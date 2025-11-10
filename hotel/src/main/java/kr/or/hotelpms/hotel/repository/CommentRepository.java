package kr.or.hotelpms.hotel.repository;

import kr.or.hotelpms.hotel.model.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {
    
    List<Comment> findByReviewIdOrderByCreatedAtAsc(Long reviewId);

    // [추가] 특정 리뷰에 달린 모든 댓글(대댓글 포함)의 수를 세는 메서드
    long countByReviewId(Long reviewId);
}