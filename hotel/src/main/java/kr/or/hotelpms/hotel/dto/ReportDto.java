package kr.or.hotelpms.hotel.dto;

import kr.or.hotelpms.hotel.model.Report;
import java.time.LocalDateTime;

// 프론트엔드로 보낼 신고 정보 DTO
public class ReportDto {

    private Long id;
    private String type; // "REVIEW" 또는 "COMMENT"
    private ReportContentDto content; // 신고된 콘텐츠의 정보
    private String reporterUsername;
    private String reason;
    private Report.ReportStatus status;
    private LocalDateTime createdAt;
    private String adminNote;

    // Report 엔티티를 ReportDto로 변환하는 생성자
    public ReportDto(Report report) {
        this.id = report.getId();
        this.reporterUsername = report.getReporterUsername();
        this.reason = report.getReason();
        this.status = report.getStatus();
        this.createdAt = report.getCreatedAt();
    this.adminNote = report.getAdminNote();

        if (report.getReview() != null) {
            this.type = "REVIEW";
            this.content = new ReportContentDto(
                report.getReview().getId(),
                report.getReview().getContent(),
                report.getReview().getUsername()
            );
        } else if (report.getComment() != null) {
            this.type = "COMMENT";
            this.content = new ReportContentDto(
                report.getComment().getId(),
                report.getComment().getContent(),
                report.getComment().getUsername(),
                report.getComment().getReview().getId() // 댓글이 달린 원본 리뷰의 ID (링크용)
            );
        }
    }

    // Overloaded constructor to include whether the author is admin
    public ReportDto(Report report, boolean authorIsAdmin) {
        this(report);
        if (this.content != null) {
            this.content.setAuthorIsAdmin(authorIsAdmin);
        }
    }

    // Getters and Setters ...
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public ReportContentDto getContent() { return content; }
    public void setContent(ReportContentDto content) { this.content = content; }
    public String getReporterUsername() { return reporterUsername; }
    public void setReporterUsername(String reporterUsername) { this.reporterUsername = reporterUsername; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public Report.ReportStatus getStatus() { return status; }
    public void setStatus(Report.ReportStatus status) { this.status = status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public String getAdminNote() { return adminNote; }
    public void setAdminNote(String adminNote) { this.adminNote = adminNote; }

    // 신고된 콘텐츠 정보를 담는 내부 DTO
    public static class ReportContentDto {
        private Long id;
        private String text;
        private String authorUsername;
        private Long parentReviewId;
    private boolean authorIsAdmin;

        public ReportContentDto(Long id, String text, String authorUsername) {
            this.id = id;
            this.text = text;
            this.authorUsername = authorUsername;
        }

        public ReportContentDto(Long id, String text, String authorUsername, Long parentReviewId) {
            this.id = id;
            this.text = text;
            this.authorUsername = authorUsername;
            this.parentReviewId = parentReviewId;
        }
        
        // Getters and Setters ...
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getText() { return text; }
        public void setText(String text) { this.text = text; }
        public String getAuthorUsername() { return authorUsername; }
        public void setAuthorUsername(String authorUsername) { this.authorUsername = authorUsername; }
        public Long getParentReviewId() { return parentReviewId; }
        public void setParentReviewId(Long parentReviewId) { this.parentReviewId = parentReviewId; }
        public boolean isAuthorIsAdmin() { return authorIsAdmin; }
        public void setAuthorIsAdmin(boolean authorIsAdmin) { this.authorIsAdmin = authorIsAdmin; }
    }
}