
package com.banking.backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;

import jakarta.validation.Valid;

import com.banking.backend.dto.UserLoginRequest;
import com.banking.backend.dto.UserRegistrationRequest;
import com.banking.backend.dto.UserResponse;
import com.banking.backend.entity.User;
import com.banking.backend.service.UserService;
import com.banking.backend.dto.AuthResponse;
import com.banking.backend.service.JwtService;

import jakarta.servlet.http.HttpServletRequest;
import com.banking.backend.service.TokenRevocationService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

	private final TokenRevocationService tokenRevocationService;
	private final JwtService jwtService;
    private final UserService userService;

    public AuthController(
            UserService userService,
            JwtService jwtService,
            TokenRevocationService tokenRevocationService) {

        this.userService = userService;
        this.jwtService = jwtService;
        this.tokenRevocationService = tokenRevocationService;
    }
    
    @PostMapping("/register")
    public ResponseEntity<UserResponse> registerUser(
            @Valid @RequestBody UserRegistrationRequest request) {

        User user = new User(
                request.getFullName(),
                request.getMobileNumber(),
                request.getPassword()
        );

        User savedUser = userService.registerUser(user);

        UserResponse response = new UserResponse(
                savedUser.getId(),
                savedUser.getFullName(),
                savedUser.getMobileNumber()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
    
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> loginUser(
            @Valid @RequestBody UserLoginRequest request) {

        User user = userService.loginUser(
                request.getMobileNumber(),
                request.getPassword()
        );

        String token = jwtService.generateToken(user.getId());

        AuthResponse response = new AuthResponse(
                user.getId(),
                user.getFullName(),
                user.getMobileNumber(),
                token,
                "Bearer"
        );

        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/me")
    public ResponseEntity<UserResponse> getCurrentUser(
            Authentication authentication) {

        UserDetails userDetails =
                (UserDetails) authentication.getPrincipal();

        Long userId = Long.valueOf(userDetails.getUsername());

        User user = userService.getUserById(userId);

        UserResponse response = new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getMobileNumber()
        );

        return ResponseEntity.ok(response);
    }

	@PostMapping("/logout")
	public ResponseEntity<String> logout(HttpServletRequest request) {
	
	    String authHeader = request.getHeader("Authorization");
	
	    if (authHeader == null || !authHeader.startsWith("Bearer ")) {
	        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
	                .body("Authorization token is missing or invalid");
	    }
	
	    String token = authHeader.substring(7);
	
	    tokenRevocationService.revokeToken(token);
	
	    return ResponseEntity.ok("Logged out successfully");
	}


}
