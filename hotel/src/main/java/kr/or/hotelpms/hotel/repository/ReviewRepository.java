package kr.or.hotelpms.hotel.repository;

import kr.or.hotelpms.hotel.model.Review;
import kr.or.hotelpms.hotel.model.ReviewStatus; // [추가] ReviewStatus enum import
import org.springframework.data.domain.Page; // [추가] Page import
import org.springframework.data.domain.Pageable; // [추가] Pageable import
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query; // [추가] Query import
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {

    // [수정] 'ACTIVE' 상태인 리뷰만 찾도록 변경 (findFirstByOrderByCreatedAtAsc -> findFirstByStatusOrderByCreatedAtAsc)
    Optional<Review> findFirstByStatusOrderByCreatedAtAsc(ReviewStatus status);

    // [추가] 'ACTIVE' 상태인 리뷰만 페이징해서 찾도록 @Query 추가
    @Query("SELECT r FROM Review r WHERE r.status = 'ACTIVE'")
    Page<Review> findAll(Pageable pageable);
}