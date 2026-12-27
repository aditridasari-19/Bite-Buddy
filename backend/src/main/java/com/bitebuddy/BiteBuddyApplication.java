package com.bitebuddy;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

// Main entry point for the BiteBuddy Spring Boot application.
// @EnableScheduling allows us to run scheduled tasks later for BiteBuddy TimeLock.
@SpringBootApplication
@EnableScheduling
public class BiteBuddyApplication {

    public static void main(String[] args) {
        SpringApplication.run(BiteBuddyApplication.class, args);
    }
}
