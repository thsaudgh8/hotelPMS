package kr.or.hotelpms.hotel.repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import kr.or.hotelpms.hotel.model.Reservation;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    List<Reservation> findByRoomIdAndCheckOutAfterAndCheckInBefore(
            Long roomId,
            LocalDate checkIn,
            LocalDate checkOut
    );

    List<Reservation> findByUserId(Long userId);

    // 고객명으로 예약 찾기
    List<Reservation> findByGuestName(String guestName);

    // 특정 날짜에 활성화된 예약 조회 (checkIn <= date < checkOut)
    List<Reservation> findByCheckInLessThanEqualAndCheckOutAfter(LocalDate checkOutDate, LocalDate checkInDate);
    
    // 특정 날짜의 체크인 예정 조회 (명시적 쿼리 사용)
    @Query("SELECT r FROM Reservation r WHERE r.checkIn = :checkInDate")
    List<Reservation> findByCheckInDate(@Param("checkInDate") LocalDate checkInDate);
    
    // 특정 날짜의 체크아웃 예정 조회 (명시적 쿼리 사용)
    @Query("SELECT r FROM Reservation r WHERE r.checkOut = :checkOutDate")
    List<Reservation> findByCheckOutDate(@Param("checkOutDate") LocalDate checkOutDate);
    
    // 미결제 예약 조회 (상태와 생성 시간 기준)
    List<Reservation> findByStatusAndCreatedAtBefore(String status, LocalDateTime cutoffTime);
    
    // 특정 상태의 예약 조회
    List<Reservation> findByStatus(String status);

    // JPQL을 사용하여 특정 기간의 총 매출과 예약 건수를 한 번에 계산
    @Query("SELECT new map(COALESCE(SUM(r.room.price), 0) as totalRevenue, COUNT(r) as totalReservations) " +
           "FROM Reservation r " + // Reservation 엔티티의 필드명은 checkIn 입니다.
           "WHERE r.checkIn >= :startDate AND r.checkIn <= :endDate AND r.status <> 'CANCELLED'")
    Map<String, Object> findPeriodicalStats(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
}
