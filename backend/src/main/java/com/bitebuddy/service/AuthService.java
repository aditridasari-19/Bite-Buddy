package com.bitebuddy.service;

import com.bitebuddy.dto.LoginRequest;
import com.bitebuddy.dto.RegisterRequest;
import com.bitebuddy.dto.UpdateProfileRequest;
import com.bitebuddy.entity.User;
import com.bitebuddy.exception.BadRequestException;
import com.bitebuddy.exception.ResourceNotFoundException;
import com.bitebuddy.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public User register(RegisterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        // Prevent duplicate student accounts with the same email
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new BadRequestException("An account with this email already exists.");
        }

        User user = new User();
        user.setName(request.getName().trim());
        user.setEmail(normalizedEmail);
        // Hash password using BCrypt before saving to MySQL
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setCollegeName(request.getCollegeName().trim());
        user.setHostelName(request.getHostelName().trim());
        user.setDeliveryAddress(request.getDeliveryAddress().trim());

        return userRepository.save(user);
    }

    public User login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new BadRequestException("Invalid email or password."));

        // Compare plain password with the BCrypt hash stored in MySQL
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new BadRequestException("Invalid email or password.");
        }

        return user;
    }

    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student account not found."));
    }

    public User updateProfile(Long id, UpdateProfileRequest request) {
        User user = getUserById(id);
        user.setName(request.getName().trim());
        user.setCollegeName(request.getCollegeName().trim());
        user.setHostelName(request.getHostelName().trim());
        user.setDeliveryAddress(request.getDeliveryAddress().trim());
        return userRepository.save(user);
    }
}
