package com.bitebuddy.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.Map;

// Simple endpoint to verify that the backend server is running.
@RestController
@RequestMapping("/api")
public class HealthController {

    @GetMapping("/health")
    public Map<String, Object> checkHealth() {
        return Map.of(
                "status", "UP",
                "app", "BiteBuddy Backend",
                "time", LocalDateTime.now().toString()
        );
    }
}
