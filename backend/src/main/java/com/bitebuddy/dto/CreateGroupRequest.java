package com.bitebuddy.dto;

import jakarta.validation.constraints.NotNull;

public class CreateGroupRequest {

    @NotNull(message = "Creator ID is required")
    private Long creatorId;

    @NotNull(message = "Restaurant ID is required")
    private Long restaurantId;

    // Suggested options: 5, 10, 15, 20, 30 minutes (defaults to 15)
    private Integer durationMinutes = 15;

    public Long getCreatorId() { return creatorId; }
    public void setCreatorId(Long creatorId) { this.creatorId = creatorId; }

    public Long getRestaurantId() { return restaurantId; }
    public void setRestaurantId(Long restaurantId) { this.restaurantId = restaurantId; }

    public Integer getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }
}
