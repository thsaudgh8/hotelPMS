package kr.or.hotelpms.hotel.repository;

import kr.or.hotelpms.hotel.model.UserNotificationDismissal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying; // Modifying 추가
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param; // Param 추가

import java.util.List;
import java.util.Set;

public interface UserNotificationDismissalRepository extends JpaRepository<UserNotificationDismissal, Long> {

    /**
     * 특정 사용자가 숨긴 알림의 ID 목록을 조회합니다.
     * @param userId 사용자 ID
     * @return 숨겨진 알림 ID의 Set
     */
    @Query("SELECT und.notification.id FROM UserNotificationDismissal und WHERE und.user.id = :userId")
    Set<Long> findDismissedNotificationIdsByUserId(@Param("userId") Long userId);

    /**
     * 특정 사용자가 주어진 알림 ID 목록 중에서 이미 숨긴 알림 ID 목록을 조회합니다.
     * @param userId 사용자 ID
     * @param notificationIds 확인할 알림 ID 목록
     * @return 주어진 목록 중 사용자가 숨긴 알림 ID의 Set
     */
    @Query("SELECT und.notification.id FROM UserNotificationDismissal und WHERE und.user.id = :userId AND und.notification.id IN :notificationIds")
    Set<Long> findDismissedNotificationIdsByUserIdAndNotificationIdIn(@Param("userId") Long userId, @Param("notificationIds") List<Long> notificationIds);

    /**
     * 특정 사용자가 특정 알림을 숨겼는지 확인합니다.
     * @param userId 사용자 ID
     * @param notificationId 알림 ID
     * @return 숨겼으면 true, 아니면 false
     */
    boolean existsByUserIdAndNotificationId(Long userId, Long notificationId);

    /**
     * 특정 알림 ID와 관련된 모든 숨김 기록을 삭제합니다. (관리자가 알림 영구 삭제 시 사용)
     * @param notificationId 삭제할 알림 ID
     */
    @Modifying // 데이터 변경 쿼리임을 명시
    void deleteByNotificationId(Long notificationId);

    /**
     * 여러 알림 ID와 관련된 모든 숨김 기록을 삭제합니다. (관리자가 여러 알림 영구 삭제 시 사용)
     * @param notificationIds 삭제할 알림 ID 목록
     */
    @Modifying
    void deleteByNotificationIdIn(List<Long> notificationIds);

    /**
     * 특정 사용자가 특정 알림에 대한 숨김 기록을 삭제합니다. (숨김 취소 기능)
     * @param userId 사용자 ID
     * @param notificationId 숨김 취소할 알림 ID
     */
    @Modifying
    void deleteByUserIdAndNotificationId(Long userId, Long notificationId);

    /**
    * 특정 사용자가 여러 알림에 대한 숨김 기록을 삭제합니다. (여러 알림 숨김 취소 기능)
    * @param userId 사용자 ID
    * @param notificationIds 숨김 취소할 알림 ID 목록
    */
    @Modifying
    void deleteByUserIdAndNotificationIdIn(Long userId, List<Long> notificationIds);
}