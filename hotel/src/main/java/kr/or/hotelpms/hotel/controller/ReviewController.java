package kr.or.hotelpms.hotel.controller;

import kr.or.hotelpms.hotel.dto.ReviewDto;
import kr.or.hotelpms.hotel.model.Review;
import kr.or.hotelpms.hotel.service.ReviewService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

// --- [추가] ---
import org.springframework.security.access.AccessDeniedException; // 1. 이 줄이 필요합니다.
import jakarta.persistence.EntityNotFoundException; // 2. 이 줄이 필요합니다.
// --- [추가] ---


@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final ReviewService reviewService;
    private final kr.or.hotelpms.hotel.service.ReportService reportService;

    public ReviewController(ReviewService reviewService, kr.or.hotelpms.hotel.service.ReportService reportService) {
        this.reviewService = reviewService;
        this.reportService = reportService;
    }

    private boolean isAdmin(UserDetails userDetails) {
        return userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    @GetMapping
    public Page<ReviewDto> getReviews(
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable,
            @AuthenticationPrincipal UserDetails userDetails) {
        return reviewService.getAllReviews(pageable, userDetails);
    }

    @PostMapping
    public ResponseEntity<ReviewDto> createReview(@RequestBody ReviewDto reviewDto,
                                                @AuthenticationPrincipal UserDetails userDetails) {
        if (userDetails == null) return ResponseEntity.status(401).build();
        Review review = new Review();
        review.setUsername(userDetails.getUsername());
        review.setContent(reviewDto.getContent());
        review.setRating(reviewDto.getRating());
        
        ReviewDto savedReviewDto = reviewService.createReviewAndGetDto(review);
        return ResponseEntity.ok(savedReviewDto);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<ReviewDto> updateReview(@PathVariable Long id, @RequestBody ReviewDto reviewDto,
                                                @AuthenticationPrincipal UserDetails userDetails) {
        if (userDetails == null) return ResponseEntity.status(401).build();
        Review review = reviewService.findById(id);

        if (!review.getUsername().equals(userDetails.getUsername()) && !isAdmin(userDetails)) {
            return ResponseEntity.status(403).build();
        }

        ReviewDto updatedReviewDto = reviewService.updateReviewAndGetDto(review, reviewDto.getContent(), reviewDto.getRating(), userDetails);
        return ResponseEntity.ok(updatedReviewDto);
    }
    
    // --- [수정] deleteReview 메서드 (try-catch 부분은 수정 없음) ---
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteReview(@PathVariable Long id, @AuthenticationPrincipal UserDetails userDetails) {
        if (userDetails == null) return ResponseEntity.status(401).body("로그인이 필요합니다.");
        
        // [수정] try-catch로 권한 예외(AccessDeniedException) 처리
        try {
            // [수정] 서비스 메서드에 userDetails를 전달
            // (권한 확인은 서비스 레이어에서 처리)
            reviewService.deleteReview(id, userDetails); 
            return ResponseEntity.ok().build(); // 성공 시 200 OK
        } catch (AccessDeniedException e) {
            // reviewService에서 권한이 없다고 예외를 던진 경우
            return ResponseEntity.status(403).body("삭제 권한이 없습니다.");
        } catch (EntityNotFoundException e) {
            // reviewService에서 리뷰를 찾지 못한 경우
            return ResponseEntity.status(404).body("리뷰를 찾을 수 없습니다.");
        }
    }

    @PostMapping("/{id}/like")
    public ResponseEntity<ReviewDto> likeReview(@PathVariable Long id, @AuthenticationPrincipal UserDetails userDetails) {
        if (userDetails == null) return ResponseEntity.status(401).build();
        ReviewDto responseDto = reviewService.toggleLikeAndGetDto(id, userDetails.getUsername());
        return ResponseEntity.ok(responseDto);
    }

    @PostMapping("/{id}/helpful")
    public ResponseEntity<ReviewDto> helpfulReview(@PathVariable Long id, @AuthenticationPrincipal UserDetails userDetails) {
        if (userDetails == null) return ResponseEntity.status(401).build();
        ReviewDto responseDto = reviewService.toggleHelpfulAndGetDto(id, userDetails.getUsername());
        return ResponseEntity.ok(responseDto);
    }

    // 리뷰 신고 엔드포인트
    @PostMapping("/{id}/report")
    public ResponseEntity<?> reportReview(@PathVariable Long id, @RequestBody java.util.Map<String, String> body,
                                        @AuthenticationPrincipal UserDetails userDetails) {
        if (userDetails == null) return ResponseEntity.status(401).body("로그인이 필요합니다.");
        String reason = body.getOrDefault("reason", "").trim();
        if (reason.isEmpty()) return ResponseEntity.badRequest().body("신고 사유가 필요합니다.");
        try {
            reportService.reportReview(id, userDetails.getUsername(), reason);
            return ResponseEntity.ok().build();
        } catch (IllegalStateException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        } catch (jakarta.persistence.EntityNotFoundException ex) {
            // 'EntityNotFoundException'의 전체 경로를 명시해줌 (위에서 import 했으므로)
            return ResponseEntity.status(404).body(ex.getMessage());
        }
    }
}