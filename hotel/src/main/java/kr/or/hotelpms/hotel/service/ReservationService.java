package kr.or.hotelpms.hotel.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import kr.or.hotelpms.hotel.dto.ReservationDto;
import kr.or.hotelpms.hotel.model.Reservation;
import kr.or.hotelpms.hotel.model.Room;
import kr.or.hotelpms.hotel.model.User;
import kr.or.hotelpms.hotel.repository.ReservationRepository;
import kr.or.hotelpms.hotel.repository.RoomRepository;
import kr.or.hotelpms.hotel.repository.UserRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final RoomRepository roomRepository;
    private final UserRepository userRepository;
    private final AuthService authService;

    public Long getUserIdByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 유저입니다."))
                .getId();
    }

    @Transactional
    public Reservation createReservationByUsername(ReservationDto.ReservationRequest request) {
        System.out.println("예약 생성 요청 - 사용자명: " + request.getUsername());
        Long userId = getUserIdByUsername(request.getUsername());
        System.out.println("예약 생성 - 사용자 ID: " + userId);
        
        // 방 타입을 기반으로 사용 가능한 방 자동 배정
        if (request.getRoomType() == null || request.getRoomType().isEmpty()) {
            throw new IllegalArgumentException("방타입이 필요합니다.");
        }
        
        Long roomId = findAvailableRoomByType(request.getRoomType(), request.getCheckIn(), request.getCheckOut());
        
        Reservation reservation = createReservation(userId, roomId, request);
        System.out.println("예약 생성 완료 - 예약 ID: " + reservation.getId() + ", 사용자 ID: " + reservation.getUser().getId());
        
        return reservation;
    }
    
    // 방 타입을 기반으로 사용 가능한 방 찾기 (가장 작은 호수부터 우선 배정)
    private Long findAvailableRoomByType(String roomType, LocalDate checkIn, LocalDate checkOut) {
        List<Room> roomsOfType = roomRepository.findByRoomTypeIgnoreCase(roomType).stream()
                .sorted((room1, room2) -> {
                    // 방번호를 숫자로 변환하여 정렬
                    try {
                        Integer roomNum1 = Integer.parseInt(room1.getRoomNumber());
                        Integer roomNum2 = Integer.parseInt(room2.getRoomNumber());
                        return roomNum1.compareTo(roomNum2);
                    } catch (NumberFormatException e) {
                        // 숫자가 아닌 경우 문자열로 정렬
                        return room1.getRoomNumber().compareTo(room2.getRoomNumber());
                    }
                })
                .toList();
                
        if (roomsOfType.isEmpty()) {
            throw new IllegalArgumentException("해당 타입의 방이 없습니다: " + roomType);
        }
        
        // 예약 가능한 방 찾기 (가장 작은 호수부터)
        for (Room room : roomsOfType) {
            boolean isAvailable = reservationRepository
                    .findByRoomIdAndCheckOutAfterAndCheckInBefore(room.getId(), checkIn, checkOut)
                    .isEmpty();
            if (isAvailable) {
                return room.getId();
            }
        }
        
        throw new IllegalStateException("해당 기간에 " + roomType + " 타입의 예약 가능한 방이 없습니다.");
    }

    @Transactional
    public Reservation createReservation(Long userId, Long roomId, ReservationDto.ReservationRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 유저입니다."));
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 객실입니다."));

        if (!request.getCheckIn().isBefore(request.getCheckOut())) {
            throw new IllegalArgumentException("체크인 날짜는 체크아웃 날짜보다 앞서야 합니다.");
        }

        boolean overlapExists = reservationRepository
                .findByRoomIdAndCheckOutAfterAndCheckInBefore(roomId, request.getCheckIn(), request.getCheckOut())
                .size() > 0;
        if (overlapExists) {
            throw new IllegalStateException("해당 기간에 이미 예약이 존재합니다.");
        }

        Reservation reservation = new Reservation();
        reservation.setUser(user);
        reservation.setRoom(room);
        reservation.setCheckIn(request.getCheckIn());
        reservation.setCheckOut(request.getCheckOut());
        reservation.setPeople(request.getPeople());
        reservation.setGuestName(request.getGuestName());
        reservation.setGuestPhone(request.getGuestPhone());
        reservation.setMessage(request.getMessage()); // 요청사항 추가 (getSpecialRequests() -> getMessage())
        reservation.setPaymentStatus("PENDING");
        reservation.setStatus("PENDING_PAYMENT"); // 결제 대기 상태로 설정

        return reservationRepository.save(reservation);
    }
    
    /**
     * 미결제 예약 정리 (10분 경과 후 자동 삭제)
     */
    @Transactional
    public void cleanupPendingPaymentReservations() {
        LocalDateTime cutoffTime = LocalDateTime.now().minusMinutes(10); // 10분 전 예약들
        
        List<Reservation> pendingReservations = reservationRepository
                .findByStatusAndCreatedAtBefore("PENDING_PAYMENT", cutoffTime);
        
        for (Reservation reservation : pendingReservations) {
            reservationRepository.delete(reservation);
            System.out.println("미결제 예약 자동 삭제: 예약 ID " + reservation.getId());
        }
        
        if (!pendingReservations.isEmpty()) {
            System.out.println("PENDING_PAYMENT 상태의 예약들을 정리했습니다: " + pendingReservations.size() + "개");
        }
    }
    
    /**
     * 특정 예약을 즉시 취소
     */
    @Transactional
    public void cancelReservationById(Long reservationId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 예약입니다."));
        
        if ("PENDING_PAYMENT".equals(reservation.getStatus())) {
            reservation.setStatus("CANCELLED");
            reservation.setPaymentStatus("CANCELLED");
            reservationRepository.save(reservation);
            System.out.println("예약 취소 완료: 예약 ID " + reservationId);
        }
    }

    @Transactional(readOnly = true)
    public List<ReservationDto.ReservationResponse> getAllReservations() {
        return reservationRepository.findAll().stream()
                .filter(reservation -> !"PENDING_PAYMENT".equals(reservation.getStatus()))
                .map(ReservationDto.ReservationResponse::new)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ReservationDto.ReservationResponse> getReservationsByUser(Long userId) {
        return reservationRepository.findByUserId(userId).stream()
                .filter(reservation -> !"PENDING_PAYMENT".equals(reservation.getStatus()))
                .map(ReservationDto.ReservationResponse::new)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteReservation(Long reservationId) {
        reservationRepository.deleteById(reservationId);
    }

    @Transactional
    public Reservation updateReservation(Long reservationId, ReservationDto.ReservationRequest request) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 예약입니다."));

        Room room = roomRepository.findByRoomNumber(request.getRoomNumber())
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 객실입니다."));

        if (!request.getCheckIn().isBefore(request.getCheckOut())) {
            throw new IllegalArgumentException("체크인 날짜는 체크아웃 날짜보다 앞서야 합니다.");
        }

        boolean overlapExists = reservationRepository
                .findByRoomIdAndCheckOutAfterAndCheckInBefore(room.getId(), request.getCheckIn(), request.getCheckOut())
                .stream()
                .anyMatch(r -> !r.getId().equals(reservationId));
        if (overlapExists) {
            throw new IllegalStateException("해당 기간에 이미 예약이 존재합니다.");
        }

        reservation.setRoom(room);
        reservation.setCheckIn(request.getCheckIn());
        reservation.setCheckOut(request.getCheckOut());
        reservation.setPeople(request.getPeople());
        reservation.setGuestName(request.getGuestName());
        reservation.setGuestPhone(request.getGuestPhone());
        reservation.setMessage(request.getMessage()); // 요청사항 추가 (getSpecialRequests() -> getMessage())

        return reservationRepository.saveAndFlush(reservation);
    }

    @Transactional(readOnly = true)
    public List<ReservationDto.ReservationResponse> getReservationsByDate(LocalDate date) {
        // DB에서 직접 필터링하여 성능 개선
        return reservationRepository.findByCheckInLessThanEqualAndCheckOutAfter(date, date).stream()
                .map(ReservationDto.ReservationResponse::new)
                .collect(Collectors.toList());
    }

    @Transactional
    public Reservation updateStatus(Long reservationId, String status) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 예약입니다."));
        reservation.setStatus(status);
        return reservationRepository.save(reservation);
    }
    
    /**
     * 결제 완료로 예약 상태 변경
     */
    @Transactional
    public Reservation updateReservationToPaid(Long reservationId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 예약입니다."));
        
        if (!"PENDING".equals(reservation.getStatus()) && !"CONFIRMED".equals(reservation.getStatus())) {
            throw new IllegalStateException("결제할 수 없는 예약 상태입니다: " + reservation.getStatus());
        }
        
        reservation.setStatus("PAID");
        return reservationRepository.save(reservation);
    }
    
    /**
     * 결제 실패로 예약 취소
     */
    @Transactional
    public Reservation cancelReservationDueToPaymentFailure(Long reservationId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 예약입니다."));
        
        reservation.setStatus("CANCELLED");
        return reservationRepository.save(reservation);
    }
    
    /**
     * 예약 상태 확인
     */
    @Transactional(readOnly = true)
    public String getReservationStatus(Long reservationId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 예약입니다."));
        return reservation.getStatus();
    }
    
    /**
     * 결제 가능한 예약인지 확인
     */
    @Transactional(readOnly = true)
    public boolean isPayableReservation(Long reservationId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 예약입니다."));
        
        String status = reservation.getStatus();
        return "PENDING".equals(status) || "CONFIRMED".equals(status);
    }
    
    /**
     * 특정 날짜의 체크인 예정 목록 조회
     */
    @Transactional(readOnly = true)
    public List<ReservationDto.ReservationResponse> getCheckInsByDate(LocalDate date) {
        List<Reservation> reservations = reservationRepository.findByCheckInDate(date);
        return reservations.stream()
                .map(ReservationDto.ReservationResponse::new)
                .collect(Collectors.toList());
    }
    
    /**
     * 특정 날짜의 체크아웃 예정 목록 조회
     */
    @Transactional(readOnly = true)
    public List<ReservationDto.ReservationResponse> getCheckOutsByDate(LocalDate date) {
        List<Reservation> reservations = reservationRepository.findByCheckOutDate(date);
        return reservations.stream()
                .map(ReservationDto.ReservationResponse::new)
                .collect(Collectors.toList());
    }
    
    /**
     * 고객명으로 모든 예약 삭제 (관리자용)
     */
    @Transactional
    public void deleteReservationsByGuestName(String guestName) {
        List<Reservation> reservations = reservationRepository.findByGuestName(guestName);
        if (!reservations.isEmpty()) {
            reservationRepository.deleteAll(reservations);
            System.out.println("고객명 '" + guestName + "'의 예약 " + reservations.size() + "건이 삭제되었습니다.");
        }
    }
    
    /**
     * 게스트 예약 생성
     */
    @Transactional
    public Reservation createGuestReservation(ReservationDto.ReservationRequest request) {
        System.out.println("게스트 예약 생성 요청 - 게스트명: " + request.getGuestName());
        
        // 필수 정보 검증
        if (request.getGuestName() == null || request.getGuestName().trim().isEmpty()) {
            throw new IllegalArgumentException("게스트 이름은 필수입니다.");
        }
        if (request.getGuestPhone() == null || request.getGuestPhone().trim().isEmpty()) {
            throw new IllegalArgumentException("게스트 전화번호는 필수입니다.");
        }
        if (request.getGuestEmail() == null || request.getGuestEmail().trim().isEmpty()) {
            throw new IllegalArgumentException("게스트 이메일은 필수입니다.");
        }
        
        // 게스트 유저 생성 또는 조회
        User guestUser = authService.createGuestUser(
            request.getGuestName(),
            request.getGuestPhone(),
            request.getGuestEmail()
        );
        
        System.out.println("게스트 유저 생성/조회 완료 - ID: " + guestUser.getId());
        
        // 방 타입을 기반으로 사용 가능한 방 자동 배정
        if (request.getRoomType() == null || request.getRoomType().isEmpty()) {
            throw new IllegalArgumentException("방타입이 필요합니다.");
        }
        
        Long roomId = findAvailableRoomByType(request.getRoomType(), request.getCheckIn(), request.getCheckOut());
        
        // 기존 예약 생성 로직 사용
        Reservation reservation = createReservation(guestUser.getId(), roomId, request);
        System.out.println("게스트 예약 생성 완료 - 예약 ID: " + reservation.getId() + ", 게스트 ID: " + guestUser.getId());
        
        return reservation;
    }
    
    /**
     * 회원/게스트 통합 예약 생성
     */
    @Transactional
    public Reservation createReservationUnified(ReservationDto.ReservationRequest request, String username) {
        if (username != null && !username.trim().isEmpty()) {
            // 로그인한 회원의 예약
            return createReservationByUsername(request);
        } else {
            // 게스트 예약
            return createGuestReservation(request);
        }
    }

    /**
     * 취소된 예약들을 완전 삭제
     */
    @Transactional
    public int deleteCancelledReservations() {
        List<Reservation> cancelledReservations = reservationRepository.findByStatus("CANCELLED");
        int count = cancelledReservations.size();
        
        for (Reservation reservation : cancelledReservations) {
            reservationRepository.delete(reservation);
        }
        
        System.out.println("취소된 예약 " + count + "개를 삭제했습니다.");
        return count;
    }

    /**
     * PENDING_PAYMENT 상태의 예약들을 CONFIRMED로 변경 (관리자용 수정 기능)
     */
    @Transactional
    public int fixPendingPaymentReservations() {
        List<Reservation> pendingReservations = reservationRepository.findByStatus("PENDING_PAYMENT");
        int count = 0;
        
        for (Reservation reservation : pendingReservations) {
            // 결제가 실제로 완료되었는지 확인 (여기서는 간단히 모든 PENDING_PAYMENT를 CONFIRMED로 변경)
            reservation.setStatus("CONFIRMED");
            reservation.setPaymentStatus("COMPLETED");
            reservationRepository.save(reservation);
            count++;
            System.out.println("예약 상태 수정: ID " + reservation.getId() + 
                              " (" + reservation.getGuestName() + ") -> CONFIRMED");
        }
        
        System.out.println("PENDING_PAYMENT 상태의 예약 " + count + "개를 CONFIRMED로 변경했습니다.");
        return count;
    }

    /**
     * 특정 예약을 강제로 CONFIRMED 상태로 변경
     */
    @Transactional
    public void forceConfirmReservation(Long reservationId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 예약입니다."));
        
        reservation.setStatus("CONFIRMED");
        reservation.setPaymentStatus("COMPLETED");
        reservationRepository.saveAndFlush(reservation);
        
        System.out.println("예약 강제 확정 완료: ID " + reservationId + 
                          " (" + reservation.getGuestName() + ") -> CONFIRMED");
    }
}
