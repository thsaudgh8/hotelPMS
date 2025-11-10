package kr.or.hotelpms.hotel.controller;

import kr.or.hotelpms.hotel.dto.ReportDto;
import kr.or.hotelpms.hotel.model.Report;
import kr.or.hotelpms.hotel.model.Warning;
import kr.or.hotelpms.hotel.service.ReportService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import jakarta.persistence.EntityNotFoundException;

@RestController
@RequestMapping("/api/admin/reports") // [수정] 관리자 API 경로를 명확하게 그룹화
@PreAuthorize("hasRole('ADMIN')") // 이 컨트롤러의 모든 메서드는 ADMIN 역할 필요
public class ReportController {

    private final ReportService reportService;
    private final kr.or.hotelpms.hotel.service.UserService userService;
    private final kr.or.hotelpms.hotel.service.WarningService warningService;

    public ReportController(ReportService reportService, kr.or.hotelpms.hotel.service.UserService userService, kr.or.hotelpms.hotel.service.WarningService warningService) {
        this.reportService = reportService;
        this.userService = userService;
        this.warningService = warningService;
    }

    // [수정] 검색 및 필터 파라미터를 받는 GET 엔드포인트
    @GetMapping
    public ResponseEntity<List<ReportDto>> getReports(
            @RequestParam(required = false, defaultValue = "ALL") String status,
            @RequestParam(required = false, defaultValue = "ALL") String type,
            @RequestParam(required = false) String searchTerm) {
        
        List<ReportDto> reports = reportService.getFilteredReports(status, type, searchTerm);
        return ResponseEntity.ok(reports);
    }

    // [신규] 신고 상태를 일괄 업데이트하는 PATCH 엔드포인트
    @PatchMapping("/status")
    public ResponseEntity<Void> updateReportStatus(@RequestBody Map<String, Object> payload) {
        try {
            // 프론트에서 받은 id 리스트 (JSON에서는 숫자가 Integer로 올 수 있음)
            List<Integer> idInts = (List<Integer>) payload.get("ids");
            List<Long> ids = idInts.stream().map(Integer::longValue).collect(Collectors.toList());
            String statusStr = (String) payload.get("status");

            // 서비스의 bulk 메서드를 호출
            reportService.updateReportStatusBulk(ids, statusStr);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    // [신규] 신고된 콘텐츠를 삭제하는 DELETE 엔드포인트
    @DeleteMapping("/{reportId}/content")
    public ResponseEntity<Void> deleteReportedContent(@PathVariable Long reportId) {
        try {
            reportService.deleteReportedContent(reportId);
            return ResponseEntity.noContent().build(); // 성공 (204 No Content)
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // 관리자 액션: 사용자 정지 (reported content의 작성자 기준)
    @PostMapping("/{reportId}/suspend")
    public ResponseEntity<Void> suspendUser(@PathVariable Long reportId) {
        try {
            Report report = reportService.getReportById(reportId);
            String authorUsername = report.getReview() != null ? report.getReview().getUsername() : report.getComment().getUsername();
            var profile = userService.getUserProfile(authorUsername);
            if (profile != null && profile.getRoles() != null && profile.getRoles().contains("ROLE_ADMIN")) {
                // 관리자는 정지 불가
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }
            Long userId = userService.findUserIdByUsername(authorUsername);
            userService.suspendUserByAdmin(userId);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    // 관리자 액션: 사용자 정지 해제
    @PostMapping("/{reportId}/unsuspend")
    public ResponseEntity<Void> unsuspendUser(@PathVariable Long reportId) {
        try {
            Report report = reportService.getReportById(reportId);
            String authorUsername = report.getReview() != null ? report.getReview().getUsername() : report.getComment().getUsername();
            var profile = userService.getUserProfile(authorUsername);
            if (profile != null && profile.getRoles() != null && profile.getRoles().contains("ROLE_ADMIN")) {
                // 관리자는 정지 해제도 불필요하지만 요청을 금지
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }
            Long userId = userService.findUserIdByUsername(authorUsername);
            userService.unsuspendUserByAdmin(userId);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    // 관리자 액션: 사용자 경고 (관리자 메모에 경고 기록)
    @PostMapping("/{reportId}/warn")
    public ResponseEntity<Void> warnUser(@PathVariable Long reportId, @RequestBody(required = false) java.util.Map<String, String> body) {
        try {
            String message = body == null ? "관리자 경고" : body.getOrDefault("message", "관리자 경고");
            // adminNote에 경고 메시지 기록(기존 메모와 결합)
            Report report = reportService.getReportById(reportId);
            String prev = report.getAdminNote() == null ? "" : report.getAdminNote() + "\n";
            reportService.updateAdminNote(reportId, prev + "[WARN] " + message);
            // 실제 경고 레코드를 생성하여 사용자의 마이페이지에서 확인 가능하게 함
            String authorUsername = report.getReview() != null ? report.getReview().getUsername() : report.getComment().getUsername();
            warningService.createWarningForUsername(authorUsername, message);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    // 사용자(본인) 경고 조회 - 본인 또는 ADMIN만 조회 가능
    @PreAuthorize("hasRole('ADMIN') or #username == authentication.principal.username")
    @GetMapping("/user/{username}/warnings")
    public ResponseEntity<java.util.List<Warning>> getWarningsForUser(@PathVariable String username) {
        try {
            Long userId = userService.findUserIdByUsername(username);
            java.util.List<Warning> warnings = warningService.getWarningsForUserId(userId);
            return ResponseEntity.ok(warnings);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    // 관리자 메모 저장/수정
    @PutMapping("/{reportId}/note")
    public ResponseEntity<Void> updateAdminNote(@PathVariable Long reportId, @RequestBody java.util.Map<String, String> body) {
        try {
            String note = body.getOrDefault("note", "");
            reportService.updateAdminNote(reportId, note);
            return ResponseEntity.ok().build();
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }
}