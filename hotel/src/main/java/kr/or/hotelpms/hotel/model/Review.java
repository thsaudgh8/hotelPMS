package kr.or.hotelpms.hotel.model;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

// [수정] 파일 내부에 있던 enum ReviewStatus {...} 정의 삭제
// (별도 파일인 ReviewStatus.java를 사용)

@Entity
@Table(name = "reviews")
public class Review {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String username;
    
    @Column(length = 1000)
    private String content;
    
    private int rating;
    
    private int likeCount = 0;

    @Column(nullable = false)
    private int helpfulCount = 0;
    
    private LocalDateTime createdAt;
    
    private LocalDateTime updatedAt;

    // [수정] ReviewStatus enum을 사용 (이제 public이므로 접근 가능)
    @Enumerated(EnumType.STRING) 
    @Column(nullable = false) 
    private ReviewStatus status = ReviewStatus.ACTIVE; 

    @OneToMany(mappedBy = "review", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference
    private List<Comment> comments = new ArrayList<>();

    @OneToMany(mappedBy = "review", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<ReviewLike> likes = new HashSet<>();
    
    @OneToMany(mappedBy = "review", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<ReviewHelpful> helpfuls = new HashSet<>();

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = this.createdAt;
    }

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    // --- Getters and Setters ---
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public int getRating() { return rating; }
    public void setRating(int rating) { this.rating = rating; }
    public int getLikeCount() { return likeCount; }
    public void setLikeCount(int likeCount) { this.likeCount = likeCount; }
    public int getHelpfulCount() { return helpfulCount; } 
    public void setHelpfulCount(int helpfulCount) { this.helpfulCount = helpfulCount; } 
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    public List<Comment> getComments() { return comments; }
    public void setComments(List<Comment> comments) { this.comments = comments; }
    public Set<ReviewLike> getLikes() { return likes; }
    public void setLikes(Set<ReviewLike> likes) { this.likes = likes; }
    public Set<ReviewHelpful> getHelpfuls() { return helpfuls; } 
    public void setHelpfuls(Set<ReviewHelpful> helpfuls) { this.helpfuls = helpfuls; }
    public ReviewStatus getStatus() { return status; }
    public void setStatus(ReviewStatus status) { this.status = status; }
}