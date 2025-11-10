package kr.or.hotelpms.hotel.service;

import kr.or.hotelpms.hotel.dto.PeriodicalStatsDto;
import kr.or.hotelpms.hotel.repository.ReservationRepository;
import kr.or.hotelpms.hotel.repository.RoomRepository; // RoomRepository가 필요합니다.
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ReservationRepository reservationRepository;
    private final RoomRepository roomRepository; // 전체 객실 수를 가져오기 위해 주입

    public PeriodicalStatsDto getPeriodicalStats(String period) {
        LocalDate today = LocalDate.now();
        LocalDate startDate;
        LocalDate endDate = today;

        switch (period.toLowerCase()) {
            case "weekly":
                startDate = today.minusWeeks(1).plusDays(1);
                break;
            case "monthly":
                startDate = today.withDayOfMonth(1);
                break;
            case "yearly":
                startDate = today.withDayOfYear(1);
                break;
            case "daily":
            default:
                startDate = today;
                break;
        }

        Map<String, Object> statsMap = reservationRepository.findPeriodicalStats(startDate, endDate);
        
        // BigDecimal을 long으로 안전하게 변환합니다.
        Object revenueObj = statsMap.getOrDefault("totalRevenue", 0L);
        long totalRevenue = (revenueObj instanceof Number) ? ((Number) revenueObj).longValue() : 0L;

        long totalReservations = (long) statsMap.getOrDefault("totalReservations", 0L);

        long days = ChronoUnit.DAYS.between(startDate, endDate) + 1;
        long averageDailyRate = (days > 0) ? totalRevenue / days : 0;

        long totalRooms = roomRepository.count(); // 전체 객실 수 조회
        double occupancyRate = (totalRooms > 0 && days > 0) ? ((double) totalReservations / (totalRooms * days)) * 100 : 0;

        return PeriodicalStatsDto.builder()
                .totalRevenue(totalRevenue)
                .totalReservations(totalReservations)
                .averageDailyRate(averageDailyRate)
                .occupancyRate(Math.round(occupancyRate * 10.0) / 10.0) // 소수점 첫째 자리까지 반올림
                .build();
    }
}