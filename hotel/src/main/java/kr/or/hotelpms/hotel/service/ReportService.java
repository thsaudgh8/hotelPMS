package kr.or.hotelpms.hotel.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.EntityNotFoundException;
import kr.or.hotelpms.hotel.dto.ReportDto;
import kr.or.hotelpms.hotel.model.Comment;
import kr.or.hotelpms.hotel.model.Report;
import kr.or.hotelpms.hotel.model.Review;
import kr.or.hotelpms.hotel.repository.CommentRepository;
import kr.or.hotelpms.hotel.repository.ReportRepository;
import kr.or.hotelpms.hotel.repository.ReviewRepository;

@Service
@Transactional
public class ReportService {

    private final ReportRepository reportRepository;
    private final ReviewRepository reviewRepository;
    private final CommentRepository commentRepository;
    private final kr.or.hotelpms.hotel.service.UserService userService;

    public ReportService(ReportRepository reportRepository, ReviewRepository reviewRepository, CommentRepository commentRepository, kr.or.hotelpms.hotel.service.UserService userService) {
        this.reportRepository = reportRepository;
        this.reviewRepository = reviewRepository;
        this.commentRepository = commentRepository;
        this.userService = userService;
    }

    @Transactional(readOnly = true)
    public List<ReportDto> getFilteredReports(String status, String type, String searchTerm) {
        Specification<Report> spec = ReportSpecification.withDynamicQuery(status, type, searchTerm);
        List<Report> reports = reportRepository.findAll(spec, Sort.by(Sort.Direction.DESC, "createdAt"));
        return reports.stream().map(r -> {
            boolean isAdminAuthor = false;
            try {
                String authorUsername = r.getReview() != null ? r.getReview().getUsername() : r.getComment().getUsername();
                var profile = userService.getUserProfile(authorUsername);
                isAdminAuthor = profile != null && profile.getRoles() != null && profile.getRoles().contains("ROLE_ADMIN");
            } catch (Exception ignored) {}
            return new ReportDto(r, isAdminAuthor);
        }).collect(Collectors.toList());
    }

    /**
     * ✨ [수정된 최종 버전] 신고된 콘텐츠와 모든 관련 데이터를 안전한 순서로 삭제합니다.
     * 1. 삭제할 콘텐츠(리뷰/댓글)를 식별합니다.
     * 2. 콘텐츠에 종속된 모든 데이터를 먼저 삭제합니다 (예: 리뷰에 달린 댓글, 각 댓글/리뷰에 대한 신고).
     * 3. 모든 종속 데이터가 삭제된 후, 원본 콘텐츠를 삭제합니다.
     */
    @Transactional
    public void deleteReportedContent(Long reportId) {
        System.out.println("🎯 콘텐츠 삭제 시작 - Report ID: " + reportId);
        
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new EntityNotFoundException("Report not found with id: " + reportId));

        try {
            // --- Case 1: 신고된 콘텐츠가 '리뷰'일 경우 ---
            if (report.getReview() != null) {
                Review review = reviewRepository.findById(report.getReview().getId())
                        .orElseThrow(() -> new EntityNotFoundException("Review not found"));
                Long reviewId = review.getId();

                System.out.println("🔍 리뷰 삭제 처리 시작 - Review ID: " + reviewId);

                try {
                    // 1. 먼저 리뷰에 달린 모든 댓글의 신고를 삭제
                    List<Comment> comments = commentRepository.findByReviewIdOrderByCreatedAtAsc(reviewId);
                    System.out.println("📝 연관된 댓글 수: " + comments.size());

                    for (Comment comment : comments) {
                        // 1-1. 각 댓글에 대한 신고 삭제
                        List<Report> commentReports = reportRepository.findByCommentId(comment.getId());
                        System.out.println("🚫 댓글 관련 신고 수 (댓글 ID: " + comment.getId() + "): " + commentReports.size());
                        for (Report r : commentReports) {
                            try {
                                reportRepository.delete(r);
                            } catch (Exception e) {
                                System.err.println("❌ 댓글 신고 삭제 실패 - Report ID: " + r.getId());
                            }
                        }
                    }

                    // 2. 리뷰에 대한 모든 신고 삭제
                    List<Report> reviewReports = reportRepository.findByReviewId(reviewId);
                    System.out.println("🚫 리뷰 관련 신고 수: " + reviewReports.size());
                    for (Report r : reviewReports) {
                        try {
                            reportRepository.delete(r);
                        } catch (Exception e) {
                            System.err.println("❌ 리뷰 신고 삭제 실패 - Report ID: " + r.getId());
                        }
                    }

                    // 3. 리뷰 삭제 (cascade로 댓글도 함께 삭제됨)
                    reviewRepository.delete(review);
                    System.out.println("✅ 리뷰 삭제 완료 - Review ID: " + reviewId);

                } catch (Exception e) {
                    System.err.println("❌ 리뷰 삭제 중 오류 발생 - Review ID: " + reviewId);
                    System.err.println("오류 상세: " + e.getMessage());
                    e.printStackTrace();
                    throw new RuntimeException("리뷰 삭제 중 오류 발생: " + e.getMessage());
                }

            // --- Case 2: 신고된 콘텐츠가 '댓글'일 경우 ---
            } else if (report.getComment() != null) {
                Comment comment = commentRepository.findById(report.getComment().getId())
                        .orElseThrow(() -> new EntityNotFoundException("Comment not found"));
                Long commentId = comment.getId();

                System.out.println("🔍 댓글 삭제 처리 시작 - Comment ID: " + commentId);

                try {
                    // 1. 댓글에 대한 모든 신고 삭제
                    List<Report> commentReports = reportRepository.findByCommentId(commentId);
                    System.out.println("🚫 댓글 관련 신고 수: " + commentReports.size());
                    for (Report r : commentReports) {
                        try {
                            reportRepository.delete(r);
                        } catch (Exception e) {
                            System.err.println("❌ 댓글 신고 삭제 실패 - Report ID: " + r.getId());
                        }
                    }

                    // 2. 댓글 삭제
                    commentRepository.delete(comment);
                    System.out.println("✅ 댓글 삭제 완료 - Comment ID: " + commentId);

                } catch (Exception e) {
                    System.err.println("❌ 댓글 삭제 중 오류 발생 - Comment ID: " + commentId);
                    System.err.println("오류 상세: " + e.getMessage());
                    e.printStackTrace();
                    throw new RuntimeException("댓글 삭제 중 오류 발생: " + e.getMessage());
                }
                
            } else {
                throw new IllegalStateException("Report " + reportId + " is not associated with any content.");
            }
            
            System.out.println("✨ 콘텐츠 삭제 작업 완료 - Report ID: " + reportId);
            
        } catch (Exception e) {
            System.err.println("❌ 콘텐츠 삭제 중 오류 발생 - Report ID: " + reportId);
            System.err.println("오류 메시지: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("콘텐츠 삭제 중 오류 발생: " + e.getMessage());
        }
    }

    /**
     * Bulk deletion entrypoint used by the controller. Accepts a list of report IDs and
     * attempts to delete the associated content for each report (review/comment) by
     * delegating to {@link #deleteReportedContent(Long)}. Returns a small summary map
     * describing the result counts and any failed ids.
     */
    @Transactional
    public Map<String, Object> deleteReportedContentsBulk(List<Long> reportIds) {
        if (reportIds == null || reportIds.isEmpty()) {
            return Map.of("requested", 0, "deleted", 0, "failed", 0, "failedIds", new ArrayList<Long>());
        }

        int success = 0;
        int failed = 0;
        List<Long> failedIds = new ArrayList<>();

        for (Long id : reportIds) {
            try {
                // reuse existing single-delete logic which handles cascading and related reports
                deleteReportedContent(id);
                success++;
            } catch (Exception e) {
                failed++;
                failedIds.add(id);
            }
        }

        return Map.of(
                "requested", reportIds.size(),
                "deleted", success,
                "failed", failed,
                "failedIds", failedIds
        );
    }
    
    // (이하 다른 메소드들은 동일)
    public void reportReview(Long reviewId, String reporterUsername, String reason) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new EntityNotFoundException("Review not found"));
        if (review.getUsername().equals(reporterUsername)) {
            throw new IllegalStateException("자신이 작성한 리뷰는 신고할 수 없습니다.");
        }
        if (reportRepository.findByReviewIdAndReporterUsername(reviewId, reporterUsername).isPresent()) {
            throw new IllegalStateException("이미 신고한 댓글입니다.");
        }
        Report newReport = new Report();
        newReport.setReview(review);
        newReport.setReporterUsername(reporterUsername);
        newReport.setReason(reason);
        reportRepository.save(newReport);
    }
    
    public void updateReportStatusBulk(List<Long> ids, String status) {
        if (ids == null || ids.isEmpty()) return;
        Report.ReportStatus newStatus;
        try {
            newStatus = Report.ReportStatus.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Invalid status value: " + status);
        }
        reportRepository.updateStatusByIdIn(ids, newStatus);
    }

    public void reportComment(Long commentId, String reporterUsername, String reason) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new EntityNotFoundException("Comment not found"));
        if (comment.getUsername().equals(reporterUsername)) {
            throw new IllegalStateException("자신이 작성한 댓글은 신고할 수 없습니다.");
        }
        if (reportRepository.findByCommentIdAndReporterUsername(commentId, reporterUsername).isPresent()) {
            throw new IllegalStateException("이미 신고한 댓글입니다.");
        }
        Report newReport = new Report();
        newReport.setComment(comment);
        newReport.setReporterUsername(reporterUsername);
        newReport.setReason(reason);
        reportRepository.save(newReport);
    }

    @Transactional(readOnly = true)
    public Report getReportById(Long reportId) {
        return reportRepository.findById(reportId)
                .orElseThrow(() -> new EntityNotFoundException("Report not found with id: " + reportId));
    }

    public Report updateAdminNote(Long reportId, String note) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new EntityNotFoundException("Report not found with id: " + reportId));
        report.setAdminNote(note);
        return reportRepository.save(report);
    }
}