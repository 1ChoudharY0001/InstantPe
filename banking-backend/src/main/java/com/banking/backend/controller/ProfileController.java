
package com.banking.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import com.banking.backend.dto.ProfileUpdateRequest;
import com.banking.backend.dto.ChangePasswordRequest;
import com.banking.backend.dto.UserResponse;
import com.banking.backend.entity.User;
import com.banking.backend.service.UserService;
import com.banking.backend.entity.User;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final UserService userService;

    public ProfileController(UserService userService) {
        this.userService = userService;
    }


@GetMapping
public ResponseEntity<UserResponse> getProfile(
        Authentication authentication) {

    Long userId = Long.valueOf(authentication.getName());

    User user = userService.getUserById(userId);

    UserResponse response = new UserResponse(
            user.getId(),
            user.getFullName(),
            user.getMobileNumber()
    );

    return ResponseEntity.ok(response);
}


    @PutMapping
    public ResponseEntity<UserResponse> updateProfile(
            @Valid @RequestBody ProfileUpdateRequest request,
            Authentication authentication) {

        Long userId = Long.valueOf(authentication.getName());

        return ResponseEntity.ok(
                userService.updateProfile(userId, request)
        );
    }

    @PatchMapping("/password")
    public ResponseEntity<?> changePassword(
            @Valid @RequestBody ChangePasswordRequest request,
            Authentication authentication) {

        Long userId = Long.valueOf(authentication.getName());

        userService.changePassword(userId, request);

        return ResponseEntity.ok(
                java.util.Map.of(
                        "message", "Password changed successfully"
                )
        );
    }
}
