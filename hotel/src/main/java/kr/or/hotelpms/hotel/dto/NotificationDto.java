package kr.or.hotelpms.hotel.dto;

import kr.or.hotelpms.hotel.model.Notification;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class NotificationDto {
    private Long id;
    private String username; // 수신자 username, null이면 전체 공지
    private String title;
    private String message;
    private LocalDateTime createdAt;
    private boolean isRead;

    public static NotificationDto fromEntity(Notification notification) {
        String username = null;
        if (notification.getUser() != null) {
            username = notification.getUser().getUsername();
        }

        return NotificationDto.builder()
                .id(notification.getId())
                .username(username)
                .title(notification.getTitle())
                .message(notification.getMessage())
                .createdAt(notification.getCreatedAt())
                .isRead(notification.isRead())
                .build();
    }
}