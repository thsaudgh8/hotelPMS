package kr.or.hotelpms.hotel.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import kr.or.hotelpms.hotel.dto.ReservationDto;
import kr.or.hotelpms.hotel.model.Reservation;
import kr.or.hotelpms.hotel.service.ReservationService;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/reservations")
@RequiredArgsConstructor
public class ReservationController {

    private final ReservationService reservationService;

    @PostMapping
    public ResponseEntity<?> createReservation(
            @RequestBody ReservationDto.ReservationRequest request,
            Authentication authentication) {
        try {
            Reservation reservation;
            
            if (authentication != null && authentication.isAuthenticated() && 
                !authentication.getName().equals("anonymousUser")) {
                // 로그인한 회원의 예약
                String username = authentication.getName();
                System.out.println("회원 예약 생성 요청 - 사용자명: " + username);
                reservation = reservationService.createReservationByUsername(request);
            } else {
                // 게스트 예약 - 필수 정보 검증
                if (request.getGuestName() == null || request.getGuestPhone() == null || request.getGuestEmail() == null) {
                    return ResponseEntity.badRequest().body("게스트 예약 시 이름, 전화번호, 이메일은 필수입니다.");
                }
                System.out.println("게스트 예약 생성 요청 - 게스트명: " + request.getGuestName());
                reservation = reservationService.createGuestReservation(request);
            }
            
            return ResponseEntity.ok(new ReservationDto.ReservationResponse(reservation));
        } catch (Exception e) {
            System.err.println("예약 생성 실패: " + e.getMessage());
            return ResponseEntity.badRequest().body("예약 처리 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<ReservationDto.ReservationResponse>> getUserReservations(@PathVariable Long userId) {
        return ResponseEntity.ok(reservationService.getReservationsByUser(userId));
    }

    // 현재 로그인한 사용자의 예약 목록 조회
    @GetMapping("/my")
    public ResponseEntity<List<ReservationDto.ReservationResponse>> getMyReservations() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        System.out.println("예약 조회 요청 - 사용자명: " + username);
        
        Long userId = reservationService.getUserIdByUsername(username);
        System.out.println("사용자 ID: " + userId);
        
        List<ReservationDto.ReservationResponse> reservations = reservationService.getReservationsByUser(userId);
        System.out.println("조회된 예약 수: " + reservations.size());
        
        return ResponseEntity.ok(reservations);
    }

    @GetMapping("/admin/all")
    public ResponseEntity<List<ReservationDto.ReservationResponse>> getAllReservations() {
        return ResponseEntity.ok(reservationService.getAllReservations());
    }

    @GetMapping("/date")
    public ResponseEntity<List<ReservationDto.ReservationResponse>> getReservationsByDate(
            @RequestParam("date") String dateStr) {
        LocalDate date = LocalDate.parse(dateStr);
        return ResponseEntity.ok(reservationService.getReservationsByDate(date));
    }

    @PutMapping("/{reservationId}")
    public ResponseEntity<ReservationDto.ReservationResponse> updateReservation(
            @PathVariable Long reservationId,
            @RequestBody ReservationDto.ReservationRequest request) {
        Reservation updated = reservationService.updateReservation(reservationId, request);
        return ResponseEntity.ok(new ReservationDto.ReservationResponse(updated));
    }

    @PutMapping("/{reservationId}/status")
    public ResponseEntity<ReservationDto.ReservationResponse> updateStatus(
            @PathVariable Long reservationId,
            @RequestParam String status) {
        Reservation updated = reservationService.updateStatus(reservationId, status);
        return ResponseEntity.ok(new ReservationDto.ReservationResponse(updated));
    }

        @DeleteMapping("/{reservationId}")
    public ResponseEntity<Void> deleteReservation(@PathVariable Long reservationId) {
        reservationService.deleteReservation(reservationId);
        return ResponseEntity.noContent().build();
    }

    // 관리자용 - 고객명으로 모든 예약 삭제
    @DeleteMapping("/admin/guest/{guestName}")
    public ResponseEntity<Void> deleteReservationsByGuestName(@PathVariable String guestName) {
        reservationService.deleteReservationsByGuestName(guestName);
        return ResponseEntity.noContent().build();
    }

    // 취소된 예약들을 완전 삭제
    @PostMapping("/cleanup-cancelled")
    public ResponseEntity<String> cleanupCancelledReservations() {
        try {
            int deletedCount = reservationService.deleteCancelledReservations();
            return ResponseEntity.ok("취소된 예약 " + deletedCount + "개를 삭제했습니다.");
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("취소된 예약 삭제 중 오류 발생: " + e.getMessage());
        }
    }

    // 관리자용 - PENDING_PAYMENT 상태의 예약을 CONFIRMED로 변경
    @PostMapping("/admin/fix-pending-payments")
    public ResponseEntity<String> fixPendingPaymentReservations() {
        try {
            int fixedCount = reservationService.fixPendingPaymentReservations();
            return ResponseEntity.ok("PENDING_PAYMENT 상태의 예약 " + fixedCount + "개를 CONFIRMED로 변경했습니다.");
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("예약 상태 수정 중 오류 발생: " + e.getMessage());
        }
    }

    // 특정 예약 ID의 상태를 수동으로 CONFIRMED로 변경
    @PostMapping("/admin/confirm-reservation/{reservationId}")
    public ResponseEntity<String> confirmSpecificReservation(@PathVariable Long reservationId) {
        try {
            reservationService.forceConfirmReservation(reservationId);
            return ResponseEntity.ok("예약 ID " + reservationId + "를 CONFIRMED로 변경했습니다.");
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("예약 상태 수정 중 오류 발생: " + e.getMessage());
        }
    }
}
