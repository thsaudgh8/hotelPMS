package kr.or.hotelpms.hotel.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.Objects;

@Entity
@Table(name = "user_notification_dismissal", uniqueConstraints = {
    // 한 사용자가 같은 알림을 여러 번 숨길 수 없도록 UNIQUE 제약 조건 설정
    @UniqueConstraint(columnNames = {"user_id", "notification_id"})
})
public class UserNotificationDismissal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "notification_id", nullable = false)
    private Notification notification;

    @Column(name = "dismissed_at", nullable = false)
    private LocalDateTime dismissedAt;

    // --- Constructors ---
    protected UserNotificationDismissal() {} // JPA Library 위한 기본 생성자

    public UserNotificationDismissal(User user, Notification notification) {
        // Null 체크 추가
        if (user == null || notification == null) {
            throw new IllegalArgumentException("User and Notification cannot be null for UserNotificationDismissal");
        }
        this.user = user;
        this.notification = notification;
        this.dismissedAt = LocalDateTime.now();
    }

    // --- Getters ---
    public Long getId() { return id; }
    public User getUser() { return user; }
    public Notification getNotification() { return notification; }
    public LocalDateTime getDismissedAt() { return dismissedAt; }

    // --- Setters (필요 시) ---
    // id는 자동 생성되므로 Setter 불필요
    // user, notification, dismissedAt은 생성 시 설정 권장
    // public void setUser(User user) { this.user = user; }
    // public void setNotification(Notification notification) { this.notification = notification; }
    // public void setDismissedAt(LocalDateTime dismissedAt) { this.dismissedAt = dismissedAt; }


    // --- equals() and hashCode() ---
    // user와 notification 기준으로 동일성 비교
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        UserNotificationDismissal that = (UserNotificationDismissal) o;
        // id가 null일 수 있으므로 user와 notification으로 비교 (User와 Notification의 equals/hashCode 구현 필요)
        // User와 Notification 엔티티에 id 기반의 equals/hashCode가 구현되어 있다고 가정합니다.
        return Objects.equals(user, that.user) &&
               Objects.equals(notification, that.notification);
    }

    @Override
    public int hashCode() {
         // User와 Notification의 hashCode 구현 필요 (id 기반 가정)
        return Objects.hash(user, notification);
    }

    // --- toString() (로깅 등에 유용) ---
    @Override
    public String toString() {
        return "UserNotificationDismissal{" +
                "id=" + id +
                ", userId=" + (user != null ? user.getId() : "null") + // NullPointerException 방지
                ", notificationId=" + (notification != null ? notification.getId() : "null") + // NullPointerException 방지
                ", dismissedAt=" + dismissedAt +
                '}';
    }
}