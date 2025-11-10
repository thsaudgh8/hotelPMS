package kr.or.hotelpms.hotel.service;

import jakarta.persistence.EntityNotFoundException;
import kr.or.hotelpms.hotel.dto.ReviewDto;
import kr.or.hotelpms.hotel.model.Report; // [추가]
import kr.or.hotelpms.hotel.model.Review;
import kr.or.hotelpms.hotel.model.ReviewStatus; // [추가]
import kr.or.hotelpms.hotel.model.ReviewHelpful;
import kr.or.hotelpms.hotel.model.ReviewLike;
import kr.or.hotelpms.hotel.repository.CommentRepository;
import kr.or.hotelpms.hotel.repository.ReportRepository; // [추가]
import kr.or.hotelpms.hotel.repository.ReviewHelpfulRepository;
import kr.or.hotelpms.hotel.repository.ReviewLikeRepository;
import kr.or.hotelpms.hotel.repository.ReviewRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException; // [추가]
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Transactional
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ReviewLikeRepository reviewLikeRepository;
    private final ReviewHelpfulRepository reviewHelpfulRepository; 
    private final CommentRepository commentRepository;
    private final ReportRepository reportRepository; // [추가]
    private static final int MAX_REVIEWS = 100;

    // [수정] ReportRepository 주입
    public ReviewService(ReviewRepository reviewRepository, ReviewLikeRepository reviewLikeRepository,
                         ReviewHelpfulRepository reviewHelpfulRepository, CommentRepository commentRepository,
                         ReportRepository reportRepository) { // [추가]
        this.reviewRepository = reviewRepository;
        this.reviewLikeRepository = reviewLikeRepository;
        this.reviewHelpfulRepository = reviewHelpfulRepository; 
        this.commentRepository = commentRepository;
        this.reportRepository = reportRepository; // [추가]
    }

    @Transactional(readOnly = true)
    public Page<ReviewDto> getAllReviews(Pageable pageable, UserDetails currentUser) {
        // [수정] Repository의 findAll을 호출 (이제 @Query에 의해 'ACTIVE'만 조회됨)
        Page<Review> reviewsPage = reviewRepository.findAll(pageable);
        Set<Long> likedReviewIds = Collections.emptySet();
        Set<Long> helpfuledReviewIds = Collections.emptySet(); 

        if (currentUser != null) {
            List<Long> reviewIds = reviewsPage.getContent().stream()
                    .map(Review::getId)
                    .collect(Collectors.toList());

            if (!reviewIds.isEmpty()) {
                likedReviewIds = reviewLikeRepository.findByReviewIdInAndUsername(reviewIds, currentUser.getUsername())
                        .stream()
                        .map(like -> like.getReview().getId())
                        .collect(Collectors.toSet());
                
                helpfuledReviewIds = reviewHelpfulRepository.findByReviewIdInAndUsername(reviewIds, currentUser.getUsername())
                        .stream()
                        .map(helpful -> helpful.getReview().getId())
                        .collect(Collectors.toSet());
            }
        }

        final Set<Long> finalLikedReviewIds = likedReviewIds;
        final Set<Long> finalHelpfuledReviewIds = helpfuledReviewIds; 
        
        return reviewsPage.map(review -> {
            long totalCommentCount = commentRepository.countByReviewId(review.getId());
            return new ReviewDto(review, finalLikedReviewIds.contains(review.getId()), finalHelpfuledReviewIds.contains(review.getId()), totalCommentCount);
        });
    }

    private Review saveReview(Review review) {
        Review savedReview = reviewRepository.save(review);
        long totalReviews = reviewRepository.count();
        if (totalReviews > MAX_REVIEWS) {
            // [수정] 'ACTIVE' 상태의 리뷰만 찾아서 삭제하도록 변경
            reviewRepository.findFirstByStatusOrderByCreatedAtAsc(ReviewStatus.ACTIVE) 
                    .ifPresent(reviewRepository::delete);
        }
        return savedReview;
    }

    public ReviewDto createReviewAndGetDto(Review review) {
        Review savedReview = this.saveReview(review);
        return new ReviewDto(savedReview, false, false, 0);
    }

    public ReviewDto updateReviewAndGetDto(Review review, String content, int rating, UserDetails userDetails) {
        review.setContent(content);
        review.setRating(rating);
        boolean isLiked = reviewLikeRepository.findByReviewIdAndUsername(review.getId(), userDetails.getUsername()).isPresent();
        boolean isHelpfuled = reviewHelpfulRepository.findByReviewIdAndUsername(review.getId(), userDetails.getUsername()).isPresent(); 
        long totalCommentCount = commentRepository.countByReviewId(review.getId());
        return new ReviewDto(review, isLiked, isHelpfuled, totalCommentCount); 
    }

    // --- [수정] 리뷰 삭제 메서드 -> 소프트 삭제(Soft Delete)로 변경 ---
    // (참고: ReviewController에서도 이 메서드에 currentUser를 넘겨주도록 수정해야 합니다)
    public void deleteReview(Long id, UserDetails currentUser) {
        // 1. 리뷰를 DB에서 찾음
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Review not found with id: " + id));

        // 2. 권한 확인: 리뷰 작성자 본인인지 확인
        if (currentUser == null || !review.getUsername().equals(currentUser.getUsername())) {
            // (관리자는 별도 로직이 필요할 수 있으나, 일단 본인만 삭제 가능하도록)
            throw new AccessDeniedException("You do not have permission to delete this review.");
        }
        
        // 3. (중요!) DB에서 삭제(DELETE)하는 대신, 상태만 변경
        review.setStatus(ReviewStatus.DELETED_BY_USER);
        reviewRepository.save(review); // UPDATE 쿼리 실행

        // 4. (부가 작업) 이 리뷰에 걸려있던 '신고'가 있다면, '해결됨'으로 자동 처리
        // (Report.java에 ReportStatus.RESOLVED가 있다고 가정)
        List<Report> reports = reportRepository.findByReviewId(id);
        if (!reports.isEmpty()) {
            for (Report report : reports) {
                report.setStatus(Report.ReportStatus.RESOLVED); // 상태를 '해결됨'으로
                report.setAdminNote("작성자가 자진 삭제하여 자동 종결되었습니다."); // 관리자 메모 추가
            }
            reportRepository.saveAll(reports); // 신고 내역 업데이트
        }
    }

    // --- (toggleLike, toggleHelpful 메서드는 수정 없음) ---
    private Review toggleLikeInternal(Long reviewId, String username) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new EntityNotFoundException("Review not found with id: " + reviewId));
        Optional<ReviewLike> existingLike = reviewLikeRepository.findByReviewIdAndUsername(reviewId, username);
        if (existingLike.isPresent()) {
            reviewLikeRepository.delete(existingLike.get());
            review.setLikeCount(review.getLikeCount() - 1);
        } else {
            reviewLikeRepository.save(new ReviewLike(review, username));
            review.setLikeCount(review.getLikeCount() + 1);
        }
        return review;
    }

    public ReviewDto toggleLikeAndGetDto(Long reviewId, String username) {
        Review updatedReview = this.toggleLikeInternal(reviewId, username);
        boolean isLikedNow = reviewLikeRepository.findByReviewIdAndUsername(reviewId, username).isPresent();
        boolean isHelpfuled = reviewHelpfulRepository.findByReviewIdAndUsername(reviewId, username).isPresent();
        long totalCommentCount = commentRepository.countByReviewId(reviewId);
        return new ReviewDto(updatedReview, isLikedNow, isHelpfuled, totalCommentCount);
    }
    
    private Review toggleHelpfulInternal(Long reviewId, String username) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new EntityNotFoundException("Review not found with id: " + reviewId));
        Optional<ReviewHelpful> existingHelpful = reviewHelpfulRepository.findByReviewIdAndUsername(reviewId, username);
        if (existingHelpful.isPresent()) {
            reviewHelpfulRepository.delete(existingHelpful.get());
            review.setHelpfulCount(review.getHelpfulCount() - 1);
        } else {
            reviewHelpfulRepository.save(new ReviewHelpful(review, username));
            review.setHelpfulCount(review.getHelpfulCount() + 1);
        }
        return review;
    }

    public ReviewDto toggleHelpfulAndGetDto(Long reviewId, String username) {
        Review updatedReview = this.toggleHelpfulInternal(reviewId, username);
        boolean isLiked = reviewLikeRepository.findByReviewIdAndUsername(reviewId, username).isPresent();
        boolean isHelpfuledNow = reviewHelpfulRepository.findByReviewIdAndUsername(reviewId, username).isPresent();
        long totalCommentCount = commentRepository.countByReviewId(reviewId);
        return new ReviewDto(updatedReview, isLiked, isHelpfuledNow, totalCommentCount);
    }

    public Review findById(Long id) {
        return reviewRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Review not found with id: " + id));
    }
}