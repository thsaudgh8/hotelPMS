package kr.or.hotelpms.hotel.service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import kr.or.hotelpms.hotel.dto.PaymentCompleteRequest;
import kr.or.hotelpms.hotel.dto.PaymentResponse;
import kr.or.hotelpms.hotel.dto.PaymentVerificationRequest;
import kr.or.hotelpms.hotel.model.Payment;
import kr.or.hotelpms.hotel.model.Reservation;
import kr.or.hotelpms.hotel.model.User;
import kr.or.hotelpms.hotel.repository.PaymentRepository;
import kr.or.hotelpms.hotel.repository.ReservationRepository;
import kr.or.hotelpms.hotel.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * 결제 서비스
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final ReservationRepository reservationRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    // PortOne API 설정 API 삽입하세요 
    @Value("${portone.api.key}")
    private String portoneApiKey;

    @Value("${portone.api.secret}")
    private String portoneApiSecret;
    
    @Value("${portone.imp-code:imp52475248}")
    private String impCode;
    
    private static final String PORTONE_API_URL = "https://api.iamport.kr";

    /**
     * PortOne 액세스 토큰 발급
     */
    private String getPortOneAccessToken() {
        try {
            String url = PORTONE_API_URL + "/users/getToken";

            // JSON 직접 만들기
            String requestJson = "{"
                    + "\"imp_key\":\"" + portoneApiKey + "\","
                    + "\"imp_secret\":\"" + portoneApiSecret + "\""
                    + "}";

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<String> request = new HttpEntity<>(requestJson, headers);

            ResponseEntity<String> response = restTemplate.postForEntity(url, request, String.class);

            log.info("PortOne Token API Response: {}", response.getBody());

            if (response.getStatusCode() == HttpStatus.OK) {
                JsonNode jsonNode = objectMapper.readTree(response.getBody());
                return jsonNode.path("response").path("access_token").asText();
            }

            throw new RuntimeException("PortOne 액세스 토큰 발급 실패 (응답 코드: " + response.getStatusCode() + ")");

        } catch (Exception e) {
            log.error("PortOne 액세스 토큰 발급 실패", e);
            throw new RuntimeException("PortOne 액세스 토큰 발급 실패: " + e.getMessage());
        }
    }

    /**
     * PortOne 결제 정보 조회
     */
    private JsonNode getPortOnePaymentInfo(String impUid) {
        try {
            String accessToken = getPortOneAccessToken();
            String url = PORTONE_API_URL + "/payments/" + impUid;

            HttpHeaders headers = new HttpHeaders();
            headers.setBearerAuth(accessToken);

            HttpEntity<Void> request = new HttpEntity<>(headers);

            ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.GET, request, String.class);

            if (response.getStatusCode() == HttpStatus.OK) {
                JsonNode jsonNode = objectMapper.readTree(response.getBody());
                return jsonNode.path("response");
            }

            throw new RuntimeException("PortOne 결제 정보 조회 실패");

        } catch (Exception e) {
            log.error("PortOne 결제 정보 조회 실패: impUid={}", impUid, e);
            throw new RuntimeException("PortOne 결제 정보 조회 실패: " + e.getMessage());
        }
    }

    /**
     * 결제 검증
     */
    public PaymentResponse verifyPayment(PaymentVerificationRequest request) {
        try {
            log.info("결제 검증 시작: impUid={}, merchantUid={}", request.getImp_uid(), request.getMerchant_uid());

            // PortOne에서 결제 정보 조회
            JsonNode paymentInfo = getPortOnePaymentInfo(request.getImp_uid());

            String status = paymentInfo.path("status").asText();
            int amount = paymentInfo.path("amount").asInt();
            String merchantUid = paymentInfo.path("merchant_uid").asText();

            // 주문번호 검증
            if (!merchantUid.equals(request.getMerchant_uid())) {
                throw new RuntimeException("주문번호가 일치하지 않습니다.");
            }

            // 결제 상태 확인
            if (!"paid".equals(status)) {
                throw new RuntimeException("결제가 완료되지 않았습니다: " + status);
            }

            return PaymentResponse.builder()
                    .success(true)
                    .impUid(request.getImp_uid())
                    .merchantUid(merchantUid)
                    .amount(amount)
                    .status(status)
                    .message("결제 검증 성공")
                    .build();

        } catch (Exception e) {
            log.error("결제 검증 실패", e);
            return PaymentResponse.builder()
                    .success(false)
                    .message("결제 검증 실패: " + e.getMessage())
                    .build();
        }
    }

    /**
     * 결제 완료 처리
     */
    @Transactional
    public PaymentResponse completePayment(PaymentCompleteRequest request) {
        try {
            log.info("=== 결제 완료 처리 시작 ===");
            log.info("요청 데이터: reservationId={}, impUid={}, merchantUid={}, paidAmount={}", 
                    request.getReservationId(), request.getImpUid(), request.getMerchantUid(), request.getPaidAmount());

            // 예약 정보 조회
            Reservation reservation = reservationRepository.findById(request.getReservationId())
                    .orElseThrow(() -> new RuntimeException("예약을 찾을 수 없습니다."));

            log.info("조회된 예약 정보: id={}, 게스트명={}, 현재상태={}, 현재결제상태={}", 
                    reservation.getId(), reservation.getGuestName(), reservation.getStatus(), reservation.getPaymentStatus());

            // 이미 결제된 예약인지 확인
            Optional<Payment> existingPayment = paymentRepository.findByMerchantUid(request.getMerchantUid());
            if (existingPayment.isPresent()) {
                throw new RuntimeException("이미 처리된 결제입니다.");
            }

            // PortOne에서 최종 검증
            JsonNode paymentInfo = getPortOnePaymentInfo(request.getImpUid());

            String status = paymentInfo.path("status").asText();
            int verifiedAmount = paymentInfo.path("amount").asInt();

            if (!"paid".equals(status)) {
                throw new RuntimeException("결제가 완료되지 않았습니다: " + status);
            }

            if (verifiedAmount != request.getPaidAmount()) {
                throw new RuntimeException("결제 금액이 일치하지 않습니다.");
            }

            // 결제 정보 저장
            Payment payment = Payment.builder()
                    .reservation(reservation)
                    .user(reservation.getUser())
                    .impUid(request.getImpUid())
                    .merchantUid(request.getMerchantUid())
                    .amount(request.getPaidAmount())
                    .status(Payment.PaymentStatus.COMPLETED)
                    .payMethod(request.getPayMethod())
                    .pgProvider(request.getPgProvider())
                    .applyNum(paymentInfo.path("apply_num").asText())
                    .cardNumber(paymentInfo.path("card_number").asText())
                    .cardName(paymentInfo.path("card_name").asText())
                    .build();

            Payment savedPayment = paymentRepository.save(payment);

            // 예약 상태를 결제 완료로 변경
            log.info("예약 상태 변경 전: reservationId={}, 이전 상태={}, 이전 결제상태={}", 
                    reservation.getId(), reservation.getStatus(), reservation.getPaymentStatus());
            
            try {
                reservation.setStatus("CONFIRMED"); // PAID -> CONFIRMED로 변경
                reservation.setPaymentStatus("COMPLETED");
                Reservation updatedReservation = reservationRepository.saveAndFlush(reservation);
                
                log.info("예약 상태 변경 후: reservationId={}, 새 상태={}, 새 결제상태={}", 
                        updatedReservation.getId(), updatedReservation.getStatus(), updatedReservation.getPaymentStatus());
                        
                // 변경 사항이 실제로 저장되었는지 다시 조회해서 확인
                Reservation verifyReservation = reservationRepository.findById(reservation.getId())
                        .orElseThrow(() -> new RuntimeException("예약 조회 실패"));
                log.info("예약 상태 검증: reservationId={}, 검증 상태={}, 검증 결제상태={}", 
                        verifyReservation.getId(), verifyReservation.getStatus(), verifyReservation.getPaymentStatus());
                        
            } catch (Exception e) {
                log.error("예약 상태 변경 실패: reservationId={}", reservation.getId(), e);
                throw new RuntimeException("예약 상태 변경 실패: " + e.getMessage());
            }

            log.info("결제 완료 처리 성공: paymentId={}", savedPayment.getId());

            // 게스트 사용자에게 예약 확인 이메일 발송
            try {
                User user = reservation.getUser();
                if (user != null && user.getEmail() != null) {
                    emailService.sendReservationConfirmation(
                        user.getEmail(), 
                        reservation.getGuestName(), 
                        reservation
                    );
                    log.info("예약 확인 이메일 발송 완료: {}", user.getEmail());
                }
            } catch (Exception emailEx) {
                log.error("예약 확인 이메일 발송 실패", emailEx);
                // 이메일 발송 실패해도 결제는 성공이므로 예외를 던지지 않음
            }

            return PaymentResponse.builder()
                    .success(true)
                    .paymentId(savedPayment.getId())
                    .impUid(request.getImpUid())
                    .merchantUid(request.getMerchantUid())
                    .amount(request.getPaidAmount())
                    .status("COMPLETED")
                    .payMethod(request.getPayMethod())
                    .pgProvider(request.getPgProvider())
                    .message("결제가 성공적으로 완료되었습니다.")
                    .build();

        } catch (Exception e) {
            log.error("결제 완료 처리 실패", e);
            return PaymentResponse.builder()
                    .success(false)
                    .message("결제 완료 처리 실패: " + e.getMessage())
                    .build();
        }
    }

    /**
     * 결제 실패로 인한 예약 삭제
     */
    public void cancelReservationOnPaymentFailure(Long reservationId) {
        try {
            log.info("결제 실패로 인한 예약 삭제 처리: reservationId={}", reservationId);

            Reservation reservation = reservationRepository.findById(reservationId)
                    .orElseThrow(() -> new RuntimeException("예약을 찾을 수 없습니다."));

            // 예약 상태가 PENDING_PAYMENT인 경우에만 삭제 처리
            if ("PENDING_PAYMENT".equals(reservation.getStatus())) {
                reservationRepository.delete(reservation);
                
                log.info("예약 삭제 완료: reservationId={}, 이전 상태: PENDING_PAYMENT", reservationId);
            } else {
                log.warn("예약 삭제 건너뜀: reservationId={}, 현재 상태: {}", reservationId, reservation.getStatus());
            }

        } catch (Exception e) {
            log.error("예약 삭제 처리 실패: reservationId={}", reservationId, e);
            throw new RuntimeException("예약 삭제 처리 실패: " + e.getMessage());
        }
    }

    /**
     * 결제 취소/환불
     */
    public PaymentResponse cancelPayment(Long paymentId, String reason) {
        try {
            Payment payment = paymentRepository.findById(paymentId)
                    .orElseThrow(() -> new RuntimeException("결제 정보를 찾을 수 없습니다."));

            if (payment.getStatus() != Payment.PaymentStatus.COMPLETED) {
                throw new RuntimeException("완료된 결제만 취소할 수 있습니다.");
            }

            // PortOne API로 결제 취소 요청
            String accessToken = getPortOneAccessToken();
            String url = PORTONE_API_URL + "/payments/cancel";

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("imp_uid", payment.getImpUid());
            requestBody.put("reason", reason);
            requestBody.put("amount", payment.getAmount());

            HttpHeaders headers = new HttpHeaders();
            headers.setBearerAuth(accessToken);
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

            ResponseEntity<String> response = restTemplate.postForEntity(url, request, String.class);

            if (response.getStatusCode() == HttpStatus.OK) {
                JsonNode jsonNode = objectMapper.readTree(response.getBody());
                JsonNode cancelResponse = jsonNode.path("response");

                // 결제 상태 업데이트
                payment.setStatus(Payment.PaymentStatus.CANCELLED);
                payment.setCancelAmount(payment.getAmount());
                payment.setCancelReason(reason);
                payment.setCancelledAt(LocalDateTime.now());

                paymentRepository.save(payment);

                // 예약 상태도 취소로 변경
                Reservation reservation = payment.getReservation();
                reservation.setStatus("CANCELLED");
                reservation.setPaymentStatus("CANCELLED");
                reservationRepository.save(reservation);

                return PaymentResponse.builder()
                        .success(true)
                        .paymentId(payment.getId())
                        .status("CANCELLED")
                        .message("결제가 성공적으로 취소되었습니다.")
                        .build();
            }

            throw new RuntimeException("결제 취소 API 호출 실패");

        } catch (Exception e) {
            log.error("결제 취소 실패: paymentId={}", paymentId, e);
            return PaymentResponse.builder()
                    .success(false)
                    .message("결제 취소 실패: " + e.getMessage())
                    .build();
        }
    }

    /**
     * 사용자의 결제 내역 조회
     */
    @Transactional(readOnly = true)
    public List<Payment> getUserPayments(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));

        return paymentRepository.findByUserOrderByCreatedAtDesc(user);
    }

    /**
     * 결제 정보 조회
     */
    @Transactional(readOnly = true)
    public Optional<Payment> getPaymentById(Long paymentId) {
        return paymentRepository.findById(paymentId);
    }

    /**
     * 예약의 결제 정보 조회
     */
    @Transactional(readOnly = true)
    public List<Payment> getPaymentsByReservation(Long reservationId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new RuntimeException("예약을 찾을 수 없습니다."));

        return paymentRepository.findByReservation(reservation);
    }
    
    /**
     * 웹훅 처리 - 결제 상태 변경 시 자동 처리
     */
    public void handleWebhook(String payload) {
        try {
            JsonNode webhookData = objectMapper.readTree(payload);
            String impUid = webhookData.path("imp_uid").asText();
            String status = webhookData.path("status").asText();
            
            log.info("웹훅 처리: impUid={}, status={}", impUid, status);
            
            // 결제 정보 조회
            Optional<Payment> paymentOpt = paymentRepository.findByImpUid(impUid);
            
            if (paymentOpt.isPresent()) {
                Payment payment = paymentOpt.get();
                
                if ("cancelled".equals(status)) {
                    // 결제 취소 시 예약도 취소
                    payment.setStatus(Payment.PaymentStatus.CANCELLED);
                    payment.setCancelledAt(LocalDateTime.now());
                    paymentRepository.save(payment);
                    
                    Reservation reservation = payment.getReservation();
                    reservation.setStatus("CANCELLED");
                    reservation.setPaymentStatus("CANCELLED");
                    reservationRepository.save(reservation);
                    
                    log.info("웹훅으로 결제 및 예약 취소 완료: reservationId={}", reservation.getId());
                }
            }
            
        } catch (Exception e) {
            log.error("웹훅 처리 실패", e);
            throw new RuntimeException("웹훅 처리 실패: " + e.getMessage());
        }
    }
    
    /**
     * 결제 및 예약 동시 취소
     */
    public void cancelPaymentAndReservation(Long reservationId, String reason) {
        try {
            Reservation reservation = reservationRepository.findById(reservationId)
                    .orElseThrow(() -> new RuntimeException("예약을 찾을 수 없습니다."));
            
            // 예약의 결제 정보 조회
            List<Payment> payments = paymentRepository.findByReservation(reservation);
            
            for (Payment payment : payments) {
                if (payment.getStatus() == Payment.PaymentStatus.COMPLETED) {
                    // PortOne API로 결제 취소
                    PaymentResponse cancelResult = cancelPayment(payment.getId(), reason != null ? reason : "사용자 취소");
                    
                    if (!cancelResult.isSuccess()) {
                        throw new RuntimeException("결제 취소 실패: " + cancelResult.getMessage());
                    }
                }
            }
            
            // 예약 상태 변경
            reservation.setStatus("CANCELLED");
            reservation.setPaymentStatus("CANCELLED");
            reservationRepository.save(reservation);
            
            log.info("결제 및 예약 취소 완료: reservationId={}", reservationId);
            
        } catch (Exception e) {
            log.error("결제 및 예약 취소 실패: reservationId={}", reservationId, e);
            throw new RuntimeException("결제 및 예약 취소 실패: " + e.getMessage());
        }
    }
    
    /**
     * 모든 미결제 예약 정리 (관리자용)
     */
    public void cleanupAllPendingReservations() {
        try {
            List<Reservation> pendingReservations = reservationRepository.findByStatus("PENDING_PAYMENT");
            
            for (Reservation reservation : pendingReservations) {
                reservation.setStatus("CANCELLED");
                reservation.setPaymentStatus("ADMIN_CANCELLED");
                reservationRepository.save(reservation);
                
                log.info("관리자에 의한 미결제 예약 취소: reservationId={}", reservation.getId());
            }
            
            log.info("총 {}개의 미결제 예약이 취소되었습니다.", pendingReservations.size());
            
        } catch (Exception e) {
            log.error("미결제 예약 정리 실패", e);
            throw new RuntimeException("미결제 예약 정리 실패: " + e.getMessage());
        }
    }
}