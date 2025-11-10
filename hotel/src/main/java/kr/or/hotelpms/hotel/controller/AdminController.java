package kr.or.hotelpms.hotel.controller;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import kr.or.hotelpms.hotel.dto.ReservationDto;
import kr.or.hotelpms.hotel.service.ReservationService;
import kr.or.hotelpms.hotel.service.RoomService;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {
    
    private final ReservationService reservationService;
    private final RoomService roomService;
    
    // 대시보드 통계 데이터
    @GetMapping("/dashboard/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        
        // 객실 통계
        long totalRooms = roomService.getTotalRoomCount();
        long availableRooms = roomService.getAvailableRoomCount();
        long occupiedRooms = totalRooms - availableRooms;
        double occupancyRate = totalRooms > 0 ? ((double) occupiedRooms / totalRooms) * 100 : 0;
        
        // 예약 통계
        List<ReservationDto.ReservationResponse> allReservations = reservationService.getAllReservations();
        long totalReservations = allReservations.size();
        long confirmedReservations = allReservations.stream()
            .mapToLong(r -> "CONFIRMED".equals(r.getStatus()) ? 1 : 0)
            .sum();
        
        stats.put("totalRooms", totalRooms);
        stats.put("availableRooms", availableRooms);
        stats.put("occupiedRooms", occupiedRooms);
        stats.put("occupancyRate", Math.round(occupancyRate));
        stats.put("totalReservations", totalReservations);
        stats.put("confirmedReservations", confirmedReservations);
        
        return ResponseEntity.ok(stats);
    }
    
    // 오늘의 활동 (체크인/체크아웃)
    @GetMapping("/dashboard/today-activities")
    public ResponseEntity<Map<String, Object>> getTodayActivities() {
        LocalDate today = LocalDate.now();
        
        List<ReservationDto.ReservationResponse> checkIns = reservationService.getCheckInsByDate(today);
        List<ReservationDto.ReservationResponse> checkOuts = reservationService.getCheckOutsByDate(today);
        
        Map<String, Object> activities = new HashMap<>();
        activities.put("checkIns", checkIns);
        activities.put("checkOuts", checkOuts);
        
        return ResponseEntity.ok(activities);
    }
    
    // 객실 상태 요약
    @GetMapping("/dashboard/room-status")
    public ResponseEntity<Map<String, Object>> getRoomStatusSummary() {
        Map<String, Object> roomStatus = roomService.getRoomStatusSummary();
        return ResponseEntity.ok(roomStatus);
    }
}
