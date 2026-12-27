package com.bitebuddy.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "scheduled_orders")
public class ScheduledOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "restaurant_id", nullable = false)
    private Restaurant restaurant;

    // Simple readable summary of selected food items (e.g., "2x Veg Thali, 1x Masala Chai")
    @Column(nullable = false, length = 600)
    private String foodSummary;

    @Column(nullable = false)
    private String deliveryAddress;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal totalAmount;

    // The future time the student wants the food delivered (30 mins to 5 hours from now)
    @Column(nullable = false)
    private LocalDateTime scheduledDeliveryTime;

    // Time when the backend scheduler releases the order to the restaurant
    @Column(nullable = false)
    private LocalDateTime preparationReleaseTime;

    // Status values: SCHEDULED, PLACED, CONFIRMED, PREPARING, READY, DELIVERED, CANCELLED
    @Column(nullable = false)
    private String status = "SCHEDULED";

    private LocalDateTime createdAt = LocalDateTime.now();

    public ScheduledOrder() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public Restaurant getRestaurant() { return restaurant; }
    public void setRestaurant(Restaurant restaurant) { this.restaurant = restaurant; }

    public String getFoodSummary() { return foodSummary; }
    public void setFoodSummary(String foodSummary) { this.foodSummary = foodSummary; }

    public String getDeliveryAddress() { return deliveryAddress; }
    public void setDeliveryAddress(String deliveryAddress) { this.deliveryAddress = deliveryAddress; }

    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }

    public LocalDateTime getScheduledDeliveryTime() { return scheduledDeliveryTime; }
    public void setScheduledDeliveryTime(LocalDateTime scheduledDeliveryTime) { this.scheduledDeliveryTime = scheduledDeliveryTime; }

    public LocalDateTime getPreparationReleaseTime() { return preparationReleaseTime; }
    public void setPreparationReleaseTime(LocalDateTime preparationReleaseTime) { this.preparationReleaseTime = preparationReleaseTime; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
