package kr.or.hotelpms.hotel.repository;

import kr.or.hotelpms.hotel.model.Notification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    /**
     * 특정 사용자의 개인 알림 목록을 조회합니다. (Sort 적용 가능)
     * @param userId 사용자 ID
     * @param sort 정렬 조건
     * @return 개인 알림 목록
     */
    List<Notification> findByUserId(Long userId, Sort sort);

    /**
     * 전체 공지 목록을 조회합니다. (Sort 적용 가능)
     * @param sort 정렬 조건
     * @return 전체 공지 목록
     */
    List<Notification> findByUserIsNull(Sort sort);

    /**
     * 최근 발송된 모든 알림(개인+전체) 목록을 페이징하여 조회합니다. (관리자용)
     * User 정보를 함께 가져옵니다 (Eager Loading 주의 - 성능 문제 시 Fetch Join 제거 고려).
     * @param pageable 페이징 및 정렬 정보 (기본값: createdAt DESC)
     * @return 알림 페이지 객체
     */
    @Query(value = "SELECT n FROM Notification n LEFT JOIN FETCH n.user",
           countQuery = "SELECT count(n) FROM Notification n") // Count Query 분리 권장
    Page<Notification> findAllWithUserOrderByCreatedAtDesc(Pageable pageable);

    /**
     * 자동 삭제 로직을 위해 특정 사용자의 개인 알림을 생성 시간 오름차순(오래된 순)으로 조회합니다.
     * @param userId 사용자 ID
     * @return 오래된 순으로 정렬된 개인 알림 목록
     */
    List<Notification> findByUserIdOrderByCreatedAtAsc(Long userId);

    /**
     * 특정 사용자의 개인 알림 목록을 페이징하여 조회합니다.
     * @param userId 사용자 ID
     * @param pageable 페이징 및 정렬 정보
     * @return 개인 알림 페이지 객체
     */
    Page<Notification> findPageByUserId(Long userId, Pageable pageable);

     /**
     * 특정 사용자의 개인 알림 총 개수를 조회합니다.
     * @param userId 사용자 ID
     * @return 개인 알림 개수
     */
    long countByUserId(Long userId);

    /**
     * 전체 공지의 총 개수를 조회합니다.
     * @return 전체 공지 개수
     */
    long countByUserIsNull();


    /**
     * 주어진 ID 목록에 해당하는 알림을 일괄 삭제합니다. (deleteAllByIdInBatch 대신 사용 가능)
     * @param ids 삭제할 알림 ID 목록
     */
    @Modifying
    @Query("DELETE FROM Notification n WHERE n.id IN :ids")
    void deleteByIds(@Param("ids") List<Long> ids);
}