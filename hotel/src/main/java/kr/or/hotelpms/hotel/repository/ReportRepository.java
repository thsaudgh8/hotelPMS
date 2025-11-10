package kr.or.hotelpms.hotel.repository;

import kr.or.hotelpms.hotel.model.Report;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

// [수정] JpaSpecificationExecutor 인터페이스 상속 추가
public interface ReportRepository extends JpaRepository<Report, Long>, JpaSpecificationExecutor<Report> {

    List<Report> findByCommentId(Long commentId);
    List<Report> findByReviewId(Long reviewId);

    Optional<Report> findByReviewIdAndReporterUsername(Long reviewId, String reporterUsername);
    Optional<Report> findByCommentIdAndReporterUsername(Long commentId, String reporterUsername);

    // [신규] 여러 신고의 상태를 한 번에 업데이트하는 메서드
    @Modifying
    @Query("UPDATE Report r SET r.status = :status WHERE r.id IN :ids")
    void updateStatusByIdIn(@Param("ids") List<Long> ids, @Param("status") Report.ReportStatus status);
}