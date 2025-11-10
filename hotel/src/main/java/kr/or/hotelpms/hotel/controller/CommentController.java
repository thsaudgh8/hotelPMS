package kr.or.hotelpms.hotel.controller;

import kr.or.hotelpms.hotel.dto.CommentCreateRequestDto; // [수정] DTO 임포트
import kr.or.hotelpms.hotel.exception.AuthorizationException;
import kr.or.hotelpms.hotel.model.Comment;
import kr.or.hotelpms.hotel.service.CommentService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/comments")
public class CommentController {

    private final CommentService commentService;
    private final kr.or.hotelpms.hotel.service.ReportService reportService;

    public CommentController(CommentService commentService, kr.or.hotelpms.hotel.service.ReportService reportService) {
        this.commentService = commentService;
        this.reportService = reportService;
    }

    @GetMapping("/review/{reviewId}")
    public List<Comment> getComments(@PathVariable Long reviewId) {
        return commentService.getCommentsByReviewId(reviewId);
    }

    @PostMapping("/review/{reviewId}")
    public ResponseEntity<?> createComment(@PathVariable Long reviewId,
                                           @RequestBody CommentCreateRequestDto requestDto, // [수정] Map -> DTO
                                           @AuthenticationPrincipal UserDetails userDetails) {
        if (userDetails == null) {
            return ResponseEntity.status(401).body("로그인이 필요합니다.");
        }
        
        // [수정] DTO에서 직접 데이터를 가져와 사용
        Comment createdComment = commentService.createComment(reviewId, requestDto.getParentId(), requestDto.getContent(), userDetails.getUsername());
        return ResponseEntity.ok(createdComment);
    }

    @DeleteMapping("/{commentId}")
    public ResponseEntity<?> deleteComment(@PathVariable Long commentId,
                                           @AuthenticationPrincipal UserDetails userDetails) {
        if (userDetails == null) {
            return ResponseEntity.status(401).body("로그인이 필요합니다.");
        }
        try {
            commentService.deleteComment(commentId, userDetails);
            return ResponseEntity.ok().body("Comment deleted successfully.");
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(404).body(e.getMessage());
        } catch (AuthorizationException e) {
            return ResponseEntity.status(403).body(e.getMessage());
        }
    }

    // 댓글 신고 엔드포인트
    @PostMapping("/{commentId}/report")
    public ResponseEntity<?> reportComment(@PathVariable Long commentId, @RequestBody java.util.Map<String, String> body,
                                           @AuthenticationPrincipal UserDetails userDetails) {
        if (userDetails == null) return ResponseEntity.status(401).body("로그인이 필요합니다.");
        String reason = body.getOrDefault("reason", "").trim();
        if (reason.isEmpty()) return ResponseEntity.badRequest().body("신고 사유가 필요합니다.");
        try {
            reportService.reportComment(commentId, userDetails.getUsername(), reason);
            return ResponseEntity.ok().build();
        } catch (IllegalStateException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        } catch (jakarta.persistence.EntityNotFoundException ex) {
            return ResponseEntity.status(404).body(ex.getMessage());
        }
    }
}