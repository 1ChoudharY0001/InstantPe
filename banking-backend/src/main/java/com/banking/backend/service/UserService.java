package com.banking.backend.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.banking.backend.entity.User;
import com.banking.backend.repository.UserRepository;
import com.banking.backend.exception.DuplicateMobileNumberException;
import com.banking.backend.exception.InvalidCredentialsException;
import com.banking.backend.exception.UserNotFoundException;

import org.springframework.transaction.annotation.Transactional;
import com.banking.backend.dto.ProfileUpdateRequest;
import com.banking.backend.dto.ChangePasswordRequest;
import com.banking.backend.dto.UserResponse;
import com.banking.backend.exception.DuplicateMobileNumberException;
import com.banking.backend.exception.InvalidCredentialsException;


@Service
public class UserService {

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;
	
	public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
		this.userRepository = userRepository;
		this.passwordEncoder = passwordEncoder;
	}
	
	public User registerUser(User user) {
		
		if (userRepository.findByMobileNumber(user.getMobileNumber()).isPresent()) {
		    throw new DuplicateMobileNumberException(
		            "Mobile number is already registered"
		    );
		}

        String encodedPassword = passwordEncoder.encode(user.getPassword());

        user.setPassword(encodedPassword);

        return userRepository.save(user);
	}
	

	public User loginUser(String mobileNumber, String password) {

	    User user = userRepository.findByMobileNumber(mobileNumber)
	            .orElseThrow(() ->
	                new InvalidCredentialsException(
	                    "Invalid mobile number or password"
	                )
	            );

	    if (!passwordEncoder.matches(password, user.getPassword())) {
	        throw new InvalidCredentialsException(
	                "Invalid mobile number or password"
	        );
	    }

	    return user;
	}
	
	public User getUserById(Long userId) {

	    return userRepository.findById(userId)
	            .orElseThrow(() ->
	                new UserNotFoundException("User not found")
	            );
	}

@Transactional
public UserResponse updateProfile(
        Long userId, ProfileUpdateRequest request) {

    User user = userRepository.findById(userId)
            .orElseThrow(() ->
                    new UserNotFoundException("User not found"));

    userRepository.findByMobileNumber(request.getMobileNumber())
            .ifPresent(existingUser -> {
                if (!existingUser.getId().equals(userId)) {
                    throw new DuplicateMobileNumberException(
                            "Mobile number already registered");
                }
            });

    user.setFullName(request.getFullName());
    user.setMobileNumber(request.getMobileNumber());

    User updatedUser = userRepository.save(user);

    return new UserResponse(
            updatedUser.getId(),
            updatedUser.getFullName(),
            updatedUser.getMobileNumber()
    );
}

@Transactional
public void changePassword(
        Long userId, ChangePasswordRequest request) {

    User user = userRepository.findById(userId)
            .orElseThrow(() ->
                    new UserNotFoundException("User not found"));

    if (!passwordEncoder.matches(
            request.getCurrentPassword(), user.getPassword())) {

        throw new InvalidCredentialsException(
                "Current password is incorrect");
    }

    if (passwordEncoder.matches(
            request.getNewPassword(), user.getPassword())) {

        throw new IllegalArgumentException(
                "New password must be different from current password");
    }

    user.setPassword(passwordEncoder.encode(request.getNewPassword()));

    userRepository.save(user);
}

}
