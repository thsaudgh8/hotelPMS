package kr.or.hotelpms.hotel.service;

import jakarta.persistence.EntityNotFoundException;
import kr.or.hotelpms.hotel.dto.NotificationDto;
import kr.or.hotelpms.hotel.dto.NotificationPageResponse; // [추가]
import kr.or.hotelpms.hotel.model.Notification;
import kr.or.hotelpms.hotel.model.User;
import kr.or.hotelpms.hotel.model.UserNotificationDismissal;
import kr.or.hotelpms.hotel.repository.NotificationRepository;
import kr.or.hotelpms.hotel.repository.UserRepository;
import kr.or.hotelpms.hotel.repository.UserNotificationDismissalRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors; 

@Service
@Transactional
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final UserNotificationDismissalRepository dismissalRepository;

    private static final int MAX_PERSONAL_NOTIFICATIONS = 25;

    public NotificationService(NotificationRepository notificationRepository,
                                 UserRepository userRepository,
                                 UserNotificationDismissalRepository dismissalRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.dismissalRepository = dismissalRepository;
    }

    // --- 알림 생성 ---
    // (이 메서드는 수정 없음)
    public Notification createNotificationForUsername(String username, String title, String message) {
        User user = null;
        if (username != null && !username.isBlank()) {
            user = userRepository.findByUsername(username)
                    .orElseThrow(() -> new EntityNotFoundException("User not found: " + username));
            log.info("Creating personal notification for user '{}'", username);
        } else {
            log.info("Creating global notification");
        }

        Notification n = new Notification(user, title, message);
        Notification savedNotification = notificationRepository.save(n);

        if (user != null) pruneOldPersonalNotifications(user.getId());

        log.info("Notification saved with ID: {}", savedNotification.getId());
        return savedNotification;
    }

    // (이 메서드는 수정 없음)
    private void pruneOldPersonalNotifications(Long userId) {
        List<Notification> personalNotifications = notificationRepository.findByUserIdOrderByCreatedAtAsc(userId);
        int currentSize = personalNotifications.size();

        if (currentSize > MAX_PERSONAL_NOTIFICATIONS) {
            int deleteCount = currentSize - MAX_PERSONAL_NOTIFICATIONS;
            List<Long> idsToDelete = personalNotifications.subList(0, deleteCount).stream()
                    .map(Notification::getId)
                    .toList();
            if (!idsToDelete.isEmpty()) notificationRepository.deleteAllByIdInBatch(idsToDelete);
            log.info("Deleted {} oldest personal notifications for user ID {}", idsToDelete.size(), userId);
        }
    }

    // --- [수정] 사용자 알림 조회 ---
    /**
     * 사용자의 알림 목록을 페이지 정보와 '읽지 않은 총 개수'와 함께 조회합니다.
     * @param userId 사용자 ID
     * @param pageable 페이지 요청 정보
     * @return NotificationPageResponse (페이지 객체 + 읽지 않은 총 개수)
     */
    @Transactional(readOnly = true)
    // [수정] 반환 타입이 Page<Notification> -> NotificationPageResponse 로 변경
    public NotificationPageResponse getNotificationsForUserIdPaged(Long userId, Pageable pageable) {
        if (userId == null) throw new IllegalArgumentException("User ID must be provided");

        // 1. 사용자가 숨김(dismiss) 처리한 전체 공지 ID 목록 조회 (기존 로직)
        Set<Long> dismissedIds = dismissalRepository.findDismissedNotificationIdsByUserId(userId);

        // 2. 개인 알림 및 전체 공지 목록 조회 (기존 로직)
        List<Notification> personal = notificationRepository.findByUserId(userId, pageable.getSortOr(Sort.by(Sort.Direction.DESC, "createdAt")));
        List<Notification> global = notificationRepository.findByUserIsNull(Sort.by(Sort.Direction.DESC, "createdAt"));

        // 3. 두 목록을 합치고 숨김 처리된 알림 필터링 (기존 로직)
        List<Notification> combined = new ArrayList<>();
        personal.stream().filter(n -> !dismissedIds.contains(n.getId())).forEach(combined::add);
        global.stream().filter(n -> !dismissedIds.contains(n.getId())).forEach(combined::add);

        // --- [추가] ---
        // 4. '읽지 않은 총 개수' 계산
        //    (최종 조합된 목록 'combined'를 기준으로 isRead=false 인 것들의 개수를 셉니다)
        long totalUnreadCount = combined.stream()
                .filter(n -> !n.isRead()) // n.isRead()가 false인 경우 (읽지 않음)
                .count();
        // ---------------

        // 5. 메모리에서 정렬 (기존 로직)
        combined.sort(Comparator.comparing(Notification::getCreatedAt).reversed());

        // 6. 메모리에서 페이징 처리 (기존 로직)
        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), combined.size());
        List<Notification> pageContent = (start < combined.size()) ? combined.subList(start, end) : List.of();

        // --- [수정] ---
        // 7. Notification 엔티티 목록을 NotificationDto 목록으로 변환
        //    (NotificationDto에 fromEntity static 메서드가 있다고 가정)
        List<NotificationDto> pageContentDto = pageContent.stream()
                .map(NotificationDto::fromEntity) 
                .collect(Collectors.toList());

        // 8. DTO 목록으로 Page 객체 생성
        Page<NotificationDto> notificationPage = new PageImpl<>(pageContentDto, pageable, combined.size());
        
        // 9. 최종 DTO 객체로 래핑하여 반환
        return new NotificationPageResponse(notificationPage, totalUnreadCount);
    }


    // --- 읽음 처리 ---
    // (이 메서드는 수정 없음)
    public void markAsRead(Long userId, Long notificationId) {
        Notification n = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new EntityNotFoundException("Notification not found: " + notificationId));

        if (!userRepository.existsById(userId)) throw new EntityNotFoundException("User not found: " + userId);

        if ((n.getUser() != null && n.getUser().getId().equals(userId)) || n.getUser() == null) {
            if (!n.isRead()) {
                n.setRead(true);
                notificationRepository.save(n);
            }
        } else throw new SecurityException("User " + userId + " cannot mark notification " + notificationId + " as read.");
    }

    // (이 메서드는 수정 없음)
    public void markMultipleAsRead(Long userId, List<Long> ids) {
        if (ids == null || ids.isEmpty()) return;
        if (!userRepository.existsById(userId)) throw new EntityNotFoundException("User not found: " + userId);

        List<Notification> notifications = notificationRepository.findAllById(ids);
        List<Notification> toSave = new ArrayList<>();

        for (Notification n : notifications) {
            if ((n.getUser() != null && n.getUser().getId().equals(userId)) || n.getUser() == null) {
                if (!n.isRead()) toSave.add(n);
            }
        }
        if (!toSave.isEmpty()) {
            toSave.forEach(n -> n.setRead(true));
            notificationRepository.saveAll(toSave);
        }
    }

    // --- 최근 알림 조회 (관리자) ---
    // (이 메서드는 수정 없음)
    @Transactional(readOnly = true)
    public Page<NotificationDto> getRecentNotifications(Pageable pageable) {
        return notificationRepository.findAllWithUserOrderByCreatedAtDesc(pageable)
                .map(NotificationDto::fromEntity);
    }

    // --- 삭제 / 숨김 ---
    // (이 메서드는 수정 없음)
    public void dismissNotification(Long userId, Long notificationId) {
        Notification n = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new EntityNotFoundException("Notification not found: " + notificationId));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + userId));

        if (n.getUser() != null && n.getUser().getId().equals(userId)) {
            notificationRepository.deleteById(notificationId);
        } else {
            if (n.getUser() != null && !n.getUser().getId().equals(userId))
                throw new SecurityException("Cannot dismiss another user's personal notification.");

            if (!dismissalRepository.existsByUserIdAndNotificationId(userId, notificationId)) {
                dismissalRepository.save(new UserNotificationDismissal(user, n));
            }
        }
    }

    // (이 메서드는 수정 없음)
    public void bulkDismissNotifications(Long userId, List<Long> ids) {
        if (ids == null || ids.isEmpty()) return;

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + userId));
        List<Notification> notifications = notificationRepository.findAllById(ids);
        Set<Long> alreadyDismissed = dismissalRepository.findDismissedNotificationIdsByUserIdAndNotificationIdIn(userId, ids);

        List<Long> toDelete = new ArrayList<>();
        List<UserNotificationDismissal> toDismiss = new ArrayList<>();

        for (Notification n : notifications) {
            if (n.getUser() != null && n.getUser().getId().equals(userId)) toDelete.add(n.getId());
            else if (!alreadyDismissed.contains(n.getId())) {
                if (n.getUser() != null && !n.getUser().getId().equals(userId)) continue;
                toDismiss.add(new UserNotificationDismissal(user, n));
            }
        }

        if (!toDelete.isEmpty()) notificationRepository.deleteAllByIdInBatch(toDelete);
        if (!toDismiss.isEmpty()) dismissalRepository.saveAll(toDismiss);
    }

    // (이 메서드는 수정 없음)
    public void deleteNotificationPermanently(Long notificationId) {
        Notification n = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new EntityNotFoundException("Notification not found: " + notificationId));
        dismissalRepository.deleteByNotificationId(notificationId);
        notificationRepository.delete(n);
    }

    // (이 메서드는 수정 없음)
    public void clearPersonalNotifications(Long userId) {
        List<Notification> personal = notificationRepository.findByUserId(userId, Sort.unsorted());
        List<Long> ids = personal.stream().map(Notification::getId).toList();
        if (!ids.isEmpty()) bulkDismissNotifications(userId, ids);
    }
}