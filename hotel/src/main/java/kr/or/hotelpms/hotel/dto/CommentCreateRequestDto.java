package kr.or.hotelpms.hotel.dto;

// [추가] 댓글 생성을 위한 요청 DTO
public class CommentCreateRequestDto {
    private String content;
    private Long parentId;

    // Getters and Setters
    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public Long getParentId() {
        return parentId;
    }

    public void setParentId(Long parentId) {
        this.parentId = parentId;
    }
}