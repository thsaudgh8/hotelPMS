package kr.or.hotelpms.hotel.controller;

import kr.or.hotelpms.hotel.dto.NotificationDto;
import kr.or.hotelpms.hotel.dto.NotificationPageResponse; // [추가]
import kr.or.hotelpms.hotel.model.Notification;
import kr.or.hotelpms.hotel.service.NotificationService;
import kr.or.hotelpms.hotel.service.UserService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.persistence.EntityNotFoundException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class NotificationController {

    private static final Logger log = LoggerFactory.getLogger(NotificationController.class);

    private final NotificationService notificationService;
    private final UserService userService;

    public NotificationController(NotificationService notificationService, UserService userService) {
        this.notificationService = notificationService;
        this.userService = userService;
    }

    // --- 알림 생성 (관리자 전용) ---
    // (이 메서드는 수정 없음)
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/admin/notifications")
    public ResponseEntity<?> createNotification(@RequestBody Map<String, String> body) {
        String username = body.get("username"); // null이면 전체 공지
        String title = body.get("title");
        String message = body.get("message");

        if (title == null || title.isBlank() || message == null || message.isBlank()) {
            log.warn("Failed to create notification: Title or message is empty.");
            return ResponseEntity.badRequest().body(Map.of("error", "Title and message are required."));
        }

        try {
            Notification created = notificationService.createNotificationForUsername(username, title, message);
            log.info("Notification created successfully. ID: {}", created.getId());
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (EntityNotFoundException e) {
            log.warn("Failed to create notification: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Error creating notification: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(Map.of("error", "Internal server error during notification creation."));
        }
    }

    // --- 최근 알림 조회 (관리자 전용) ---
    // (이 메서드는 수정 없음)
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/notifications/recent")
    public ResponseEntity<?> getRecentNotifications(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        page = Math.max(0, page);
        size = Math.max(1, Math.min(size, 100)); // 최대 100개
        try {
            Page<NotificationDto> notifications = notificationService.getRecentNotifications(
                    PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"))
            );
            return ResponseEntity.ok(notifications);
        } catch (Exception e) {
            log.error("Error fetching recent notifications: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to fetch recent notifications."));
        }
    }

    // --- [수정] 사용자별 알림 조회 ---
    @PreAuthorize("hasRole('ADMIN') or #username == authentication.principal.username")
    @GetMapping("/users/{username}/notifications")
    public ResponseEntity<?> getNotifications(
            @PathVariable String username,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size
    ) {
        page = Math.max(0, page);
        size = Math.max(1, Math.min(size, 50)); // 최대 50개

        try {
            Long userId = userService.findUserIdByUsername(username);
            
            // [수정] 반환 타입이 Page<Notification> -> NotificationPageResponse 로 변경됨
            NotificationPageResponse result = notificationService.getNotificationsForUserIdPaged(userId, PageRequest.of(page, size));
            
            // [수정] '읽지 않은 개수'가 포함된 result 객체를 그대로 반환
            return ResponseEntity.ok(result);
            
        } catch (EntityNotFoundException e) {
            log.warn("Failed to fetch notifications for user '{}': {}", username, e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException e) {
            log.warn("Invalid argument while fetching notifications for user '{}': {}", username, e.getMessage());
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Error fetching notifications for user '{}': {}", username, e.getMessage(), e);
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to fetch notifications."));
        }
    }

    // --- 알림 읽음 처리 ---
    // (이 메서드는 수정 없음)
    @PreAuthorize("hasRole('ADMIN') or #username == authentication.principal.username")
    @PutMapping("/users/{username}/notifications/{id}/read")
    public ResponseEntity<?> markRead(@PathVariable String username, @PathVariable Long id) {
        try {
            Long userId = userService.findUserIdByUsername(username);
            notificationService.markAsRead(userId, id);
            return ResponseEntity.ok().build();
        } catch (EntityNotFoundException e) {
            log.warn("Mark as read failed: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        } catch (SecurityException e) {
            log.warn("Mark as read failed for user '{}', notification ID {}: {}", username, id, e.getMessage());
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Error marking notification ID {} as read for user '{}': {}", id, username, e.getMessage(), e);
            return ResponseEntity.internalServerError().body(Map.of("error", "Internal server error during mark as read."));
        }
    }

    // (이 메서드는 수정 없음)
    @PreAuthorize("hasRole('ADMIN') or #username == authentication.principal.username")
    @PutMapping("/users/{username}/notifications/bulk-read")
    public ResponseEntity<?> bulkMarkNotificationsRead(@PathVariable String username, @RequestBody List<Long> ids) {
        if (ids == null || ids.isEmpty()) {
            log.warn("Bulk mark as read request for user '{}' received empty ID list.", username);
            return ResponseEntity.badRequest().body(Map.of("error", "Notification IDs must be provided."));
        }

        try {
            Long userId = userService.findUserIdByUsername(username);
            notificationService.markMultipleAsRead(userId, ids);
            return ResponseEntity.ok().build();
        } catch (EntityNotFoundException e) {
            log.warn("Bulk mark as read failed: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Error during bulk mark as read for user '{}': {}", username, e.getMessage(), e);
            return ResponseEntity.internalServerError().body(Map.of("error", "Internal server error during bulk mark as read."));
        }
    }

    // --- 알림 삭제 / 숨김 처리 ---
    // (이 메서드는 수정 없음)
    @PreAuthorize("hasRole('ADMIN') or #username == authentication.principal.username")
    @DeleteMapping("/users/{username}/notifications/{id}")
    public ResponseEntity<?> dismissNotification(@PathVariable String username, @PathVariable Long id) {
        try {
            Long userId = userService.findUserIdByUsername(username);
            notificationService.dismissNotification(userId, id);
            return ResponseEntity.noContent().build();
        } catch (EntityNotFoundException e) {
            log.warn("Dismissal failed: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        } catch (SecurityException e) {
            log.warn("Dismissal failed for user '{}', notification ID {}: {}", username, id, e.getMessage());
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Error dismissing notification ID {} for user '{}': {}", id, username, e.getMessage(), e);
            return ResponseEntity.internalServerError().body(Map.of("error", "Internal server error during dismissal."));
        }
    }

    // (이 메서드는 수정 없음)
    @PreAuthorize("hasRole('ADMIN') or #username == authentication.principal.username")
    @PostMapping("/users/{username}/notifications/bulk-delete")
    public ResponseEntity<?> bulkDismissNotifications(@PathVariable String username, @RequestBody List<Long> ids) {
        if (ids == null || ids.isEmpty()) {
            log.warn("Bulk dismiss request for user '{}' received empty ID list.", username);
            return ResponseEntity.badRequest().body(Map.of("error", "Notification IDs must be provided."));
        }

        try {
            Long userId = userService.findUserIdByUsername(username);
            notificationService.bulkDismissNotifications(userId, ids);
            return ResponseEntity.noContent().build();
        } catch (EntityNotFoundException e) {
            log.warn("Bulk dismiss failed: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        } catch (SecurityException e) {
            log.warn("Bulk dismiss partially failed for user '{}': {}", username, e.getMessage());
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Error during bulk dismiss for user '{}': {}", username, e.getMessage(), e);
            return ResponseEntity.internalServerError().body(Map.of("error", "Internal server error during bulk dismissal."));
        }
    }

    // --- 모든 개인 알림 삭제 (전체 공지는 남김) ---
    // (이 메서드는 수정 없음)
    @PreAuthorize("hasRole('ADMIN') or #username == authentication.principal.username")
    @DeleteMapping("/users/{username}/notifications")
    public ResponseEntity<?> clearAllPersonalNotifications(@PathVariable String username) {
        try {
            Long userId = userService.findUserIdByUsername(username);
            notificationService.clearPersonalNotifications(userId);
            return ResponseEntity.noContent().build();
        } catch (EntityNotFoundException e) {
            log.warn("Clear all personal notifications failed: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Error clearing personal notifications for user '{}': {}", username, e.getMessage(), e);
            return ResponseEntity.internalServerError().body(Map.of("error", "Internal server error during clearing personal notifications."));
        }
    }
}