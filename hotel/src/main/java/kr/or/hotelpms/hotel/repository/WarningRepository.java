package kr.or.hotelpms.hotel.repository;

import kr.or.hotelpms.hotel.model.Warning;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface WarningRepository extends JpaRepository<Warning, Long> {
    List<Warning> findByUserIdOrderByCreatedAtDesc(Long userId);
    
    // ✅ [추가] 가장 오래된 경고를 찾기 위한 메서드
    List<Warning> findByUserIdOrderByCreatedAtAsc(Long userId);
}