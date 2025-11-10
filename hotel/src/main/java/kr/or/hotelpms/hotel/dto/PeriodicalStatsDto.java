package kr.or.hotelpms.hotel.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class PeriodicalStatsDto {
    private long totalRevenue;
    private long totalReservations;
    private long averageDailyRate;
    private double occupancyRate;
}