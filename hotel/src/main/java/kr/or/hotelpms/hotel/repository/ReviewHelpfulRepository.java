package kr.or.hotelpms.hotel.repository;

import kr.or.hotelpms.hotel.model.ReviewHelpful;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface ReviewHelpfulRepository extends JpaRepository<ReviewHelpful, Long> {
    Optional<ReviewHelpful> findByReviewIdAndUsername(Long reviewId, String username);
    Set<ReviewHelpful> findByReviewIdInAndUsername(List<Long> reviewIds, String username);
}