package kr.or.hotelpms.hotel.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import kr.or.hotelpms.hotel.dto.ApiResponse;
import kr.or.hotelpms.hotel.dto.ChangePasswordRequest;
import kr.or.hotelpms.hotel.dto.DeleteAccountRequest;
import kr.or.hotelpms.hotel.dto.FindUsernameRequest;
import kr.or.hotelpms.hotel.dto.UpdateProfileRequest;
import kr.or.hotelpms.hotel.dto.UserDto;
import kr.or.hotelpms.hotel.service.UserService;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    // 테스트 엔드포인트
    @GetMapping("/test")
    public ResponseEntity<String> test() {
        return ResponseEntity.ok("User Controller Test Success");
    }

    // 현재 사용자 프로필 조회
    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<UserDto>> getProfile() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String username = authentication.getName();
            
            UserDto user = userService.getUserProfile(username);
            return ResponseEntity.ok(ApiResponse.success(user));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // 사용자 프로필 수정
    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<UserDto>> updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String username = authentication.getName();
            
            UserDto updatedUser = userService.updateProfile(username, request);
            return ResponseEntity.ok(ApiResponse.success(updatedUser, "프로필이 수정되었습니다."));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // 비밀번호 변경
    @PutMapping("/password")
    public ResponseEntity<ApiResponse<String>> changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String username = authentication.getName();
            
            userService.changePassword(username, request);
            return ResponseEntity.ok(ApiResponse.success("SUCCESS", "비밀번호가 변경되었습니다."));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // 회원 탈퇴
    @DeleteMapping("/account")
    public ResponseEntity<ApiResponse<String>> deleteAccount(@Valid @RequestBody DeleteAccountRequest request) {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String username = authentication.getName();
            
            userService.deleteAccount(username, request.getPassword());
            return ResponseEntity.ok(ApiResponse.success("SUCCESS", "회원 탈퇴가 완료되었습니다."));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // 회원 탈퇴 취소
    @PostMapping("/account/cancel-deletion")
    public ResponseEntity<ApiResponse<String>> cancelAccountDeletion(@Valid @RequestBody DeleteAccountRequest request) {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String username = authentication.getName();
            
            userService.cancelAccountDeletion(username, request.getPassword());
            return ResponseEntity.ok(ApiResponse.success("SUCCESS", "탈퇴 취소가 완료되었습니다."));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // 관리자용 - 모든 사용자 조회
    @GetMapping("/admin/all")
    public ResponseEntity<ApiResponse<java.util.List<UserDto>>> getAllUsers() {
        try {
            java.util.List<UserDto> users = userService.getAllUsers();
            return ResponseEntity.ok(ApiResponse.success(users));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // 관리자용 - 특정 사용자 정보 수정
    @PutMapping("/admin/{userId}")
    public ResponseEntity<ApiResponse<UserDto>> updateUserByAdmin(@PathVariable Long userId, @Valid @RequestBody UpdateProfileRequest request) {
        try {
            UserDto updatedUser = userService.updateUserByAdmin(userId, request);
            return ResponseEntity.ok(ApiResponse.success(updatedUser, "사용자 정보가 수정되었습니다."));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // 관리자용 - 사용자 삭제
    @DeleteMapping("/admin/{userId}")
    public ResponseEntity<ApiResponse<String>> deleteUserByAdmin(@PathVariable Long userId) {
        try {
            userService.deleteUserByAdmin(userId);
            return ResponseEntity.ok(ApiResponse.success("SUCCESS", "사용자가 삭제되었습니다."));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // ✅ 아이디 찾기
    @PostMapping("/find-username")
    public ResponseEntity<ApiResponse<String>> findUsername(@RequestBody FindUsernameRequest request) {
        try {
            String username = userService.findUsernameByEmailAndName(request.getEmail(), request.getName());
            return ResponseEntity.ok(ApiResponse.success(username, "아이디 찾기 성공"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        }
    }
}