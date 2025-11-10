package kr.or.hotelpms.hotel.controller;

import kr.or.hotelpms.hotel.dto.PeriodicalStatsDto;
import kr.or.hotelpms.hotel.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/dashboard")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"}) // 프론트엔드 개발 서버 주소 허용
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/stats/periodical")
    public ResponseEntity<PeriodicalStatsDto> getPeriodicalStats(@RequestParam String period) {
        PeriodicalStatsDto stats = dashboardService.getPeriodicalStats(period);
        return ResponseEntity.ok(stats);
    }
}