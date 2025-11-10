package kr.or.hotelpms.hotel.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.domain.Page;

/**
 * 마이페이지 '공지/알림' 탭에 필요한 데이터를 전송하는 DTO.
 * 알림의 페이지 정보(Page<NotificationDto>)와
 * '읽지 않은 총 개수'(totalUnreadCount)를 포함합니다.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class NotificationPageResponse {

    /**
     * 현재 페이지의 알림 목록 및 페이지 정보.
     * (content, totalPages, totalElements 등)
     */
    private Page<NotificationDto> notificationPage;

    /**
     * 사용자가 볼 수 있는 모든 알림 중 (숨김 처리 제외)
     * '읽지 않은' 상태(isRead=false)인 알림의 총 개수.
     */
    private long totalUnreadCount;
}