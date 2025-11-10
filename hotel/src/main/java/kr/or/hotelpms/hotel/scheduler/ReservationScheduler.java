package kr.or.hotelpms.hotel.scheduler;

import kr.or.hotelpms.hotel.service.ReservationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * 예약 관련 스케줄러
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class ReservationScheduler {

    private final ReservationService reservationService;

    /**
     * 10분마다 미결제 예약을 정리
     */
    @Scheduled(fixedRate = 10 * 60 * 1000) // 10분마다 실행
    public void cleanupPendingPaymentReservations() {
        try {
            log.info("미결제 예약 정리 작업 시작");
            reservationService.cleanupPendingPaymentReservations();
            log.info("미결제 예약 정리 작업 완료");
        } catch (Exception e) {
            log.error("미결제 예약 정리 작업 중 오류 발생", e);
        }
    }
}