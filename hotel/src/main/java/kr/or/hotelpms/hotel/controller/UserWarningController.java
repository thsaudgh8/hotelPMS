package kr.or.hotelpms.hotel.controller;

import kr.or.hotelpms.hotel.model.Warning;
import kr.or.hotelpms.hotel.service.WarningService;
import kr.or.hotelpms.hotel.service.UserService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users/{username}/warnings")
public class UserWarningController {

    private final WarningService warningService;
    private final UserService userService;

    public UserWarningController(WarningService warningService, UserService userService) {
        this.warningService = warningService;
        this.userService = userService;
    }

    // 본인 또는 ADMIN만 접근 가능
    @PreAuthorize("hasRole('ADMIN') or #username == authentication.principal.username")
    @GetMapping
    public ResponseEntity<Page<Warning>> getWarnings(
            @PathVariable String username,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String search
    ) {
        Long userId = userService.findUserIdByUsername(username);
        Pageable pageable = PageRequest.of(page, size);
        // WarningService returns full list; we'll do simple filtering + paging in memory for now
        List<Warning> all = warningService.getWarningsForUserId(userId);
        List<Warning> filtered = all;
        if (search != null && !search.isBlank()) {
            final String q = search.toLowerCase();
            filtered = all.stream().filter(w -> w.getMessage() != null && w.getMessage().toLowerCase().contains(q)).toList();
        }
        int start = Math.min((int)pageable.getOffset(), filtered.size());
        int end = Math.min(start + pageable.getPageSize(), filtered.size());
        Page<Warning> pageResult = new PageImpl<>(filtered.subList(start, end), pageable, filtered.size());
        return ResponseEntity.ok(pageResult);
    }

    // 본인 또는 ADMIN만 접근 가능: 경고 읽음 처리
    @PreAuthorize("hasRole('ADMIN') or #username == authentication.principal.username")
    @PutMapping("/{id}/read")
    public ResponseEntity<Void> markAsRead(@PathVariable String username, @PathVariable Long id) {
        try {
            Long userId = userService.findUserIdByUsername(username);
            var w = warningService.getWarningsForUserId(userId).stream().filter(x -> x.getId().equals(id)).findFirst().orElse(null);
            if (w == null) return ResponseEntity.notFound().build();
            w.setRead(true);
            // save via repository inside service
            warningService.save(w);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // ✅ 삭제 처리 (본인 또는 ADMIN)
    @PreAuthorize("hasRole('ADMIN') or #username == authentication.principal.username")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteWarning(@PathVariable String username, @PathVariable Long id) {
        try {
            Long userId = userService.findUserIdByUsername(username);
            Warning w = warningService.findById(id);
            if (w == null) return ResponseEntity.notFound().build();
            if (w.getUser() == null || !w.getUser().getId().equals(userId)) {
                // 소유자가 다르면 금지
                return ResponseEntity.status(403).build();
            }
            warningService.deleteById(id);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // ✅ 선택된 경고 일괄 삭제 (본인 또는 ADMIN)
    @PreAuthorize("hasRole('ADMIN') or #username == authentication.principal.username")
    @PostMapping("/bulk-delete")
    public ResponseEntity<Void> bulkDeleteWarnings(@PathVariable String username, @RequestBody List<Long> ids) {
        try {
            Long userId = userService.findUserIdByUsername(username);
            for (Long id : ids) {
                Warning w = warningService.findById(id);
                if (w == null) continue;
                if (w.getUser() == null || !w.getUser().getId().equals(userId)) {
                    // 소유자가 다르면 금지
                    return ResponseEntity.status(403).build();
                }
            }
            // 모두 검증되었으면 삭제
            for (Long id : ids) {
                warningService.deleteById(id);
            }
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // ✅ 모든 경고 삭제 (본인 또는 ADMIN)
    @PreAuthorize("hasRole('ADMIN') or #username == authentication.principal.username")
    @DeleteMapping
    public ResponseEntity<Void> clearAllWarnings(@PathVariable String username) {
        try {
            Long userId = userService.findUserIdByUsername(username);
            List<Warning> all = warningService.getWarningsForUserId(userId);
            for (Warning w : all) {
                warningService.deleteById(w.getId());
            }
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
}

