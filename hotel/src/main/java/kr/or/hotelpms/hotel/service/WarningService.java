package kr.or.hotelpms.hotel.service;

import jakarta.persistence.EntityNotFoundException;
import kr.or.hotelpms.hotel.model.User;
import kr.or.hotelpms.hotel.model.Warning;
import kr.or.hotelpms.hotel.repository.UserRepository;
import kr.or.hotelpms.hotel.repository.WarningRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class WarningService {

    private final WarningRepository warningRepository;
    private final UserRepository userRepository;

    // ✅ [추가] 경고 최대 개수 제한 정의
    private static final int MAX_WARNINGS_PER_USER = 25;

    public WarningService(WarningRepository warningRepository, UserRepository userRepository) {
        this.warningRepository = warningRepository;
        this.userRepository = userRepository;
    }

    // ✅ [수정] 경고 생성 시 오래된 경고 삭제 로직 추가
    public Warning createWarningForUsername(String username, String message) {
        User user = userRepository.findByUsername(username).orElseThrow(() -> new EntityNotFoundException("User not found: " + username));
        
        Warning newWarning = new Warning(user, message);
        Warning savedWarning = warningRepository.save(newWarning); // 1. 새 경고 저장

        // 2. 저장 후, 해당 사용자의 경고 개수 확인 및 정리
        pruneOldWarnings(user.getId());

        return savedWarning;
    }

    // ✅ [신규] 오래된 경고 삭제를 처리하는 private 메서드
    private void pruneOldWarnings(Long userId) {
        // 가장 오래된 경고부터 순서대로 정렬 (Asc)
        List<Warning> allUserWarnings = warningRepository.findByUserIdOrderByCreatedAtAsc(userId);

        if (allUserWarnings.size() > MAX_WARNINGS_PER_USER) {
            // 삭제해야 할 개수 계산
            int deleteCount = allUserWarnings.size() - MAX_WARNINGS_PER_USER;
            
            // 삭제할 경고 목록 (가장 오래된 경고)
            List<Warning> warningsToDelete = allUserWarnings.subList(0, deleteCount);
            
            warningRepository.deleteAll(warningsToDelete);
        }
    }

    public Warning save(Warning warning) {
        return warningRepository.save(warning);
    }

    @Transactional(readOnly = true)
    public List<Warning> getWarningsForUserId(Long userId) {
        // [참고] 경고 목록 조회는 최신순(Desc)을 유지합니다.
        return warningRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    // 조회 헬퍼
    @Transactional(readOnly = true)
    public Warning findById(Long id) {
        return warningRepository.findById(id).orElse(null);
    }

    // 삭제 헬퍼
    public void deleteById(Long id) {
        warningRepository.deleteById(id);
    }
}