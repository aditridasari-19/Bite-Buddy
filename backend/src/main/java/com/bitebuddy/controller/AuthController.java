package com.bitebuddy.controller;

import com.bitebuddy.dto.LoginRequest;
import com.bitebuddy.dto.RegisterRequest;
import com.bitebuddy.dto.UpdateProfileRequest;
import com.bitebuddy.entity.User;
import com.bitebuddy.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

// Handles student registration, login, and profile updates.
@RestController
@RequestMapping("/api")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/auth/register")
    public ResponseEntity<User> register(@Valid @RequestBody RegisterRequest request) {
        User created = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PostMapping("/auth/login")
    public User login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/users/{id}")
    public User getProfile(@PathVariable Long id) {
        return authService.getUserById(id);
    }

    @PutMapping("/users/{id}")
    public User updateProfile(@PathVariable Long id, @Valid @RequestBody UpdateProfileRequest request) {
        return authService.updateProfile(id, request);
    }
}
