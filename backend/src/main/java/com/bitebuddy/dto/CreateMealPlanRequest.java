package com.bitebuddy.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;

public class CreateMealPlanRequest {

    @NotNull(message = "User ID is required")
    private Long userId;

    @NotNull(message = "Food item ID is required")
    private Long foodItemId;

    @NotNull(message = "Duration is required")
    private Integer durationDays;

    @NotEmpty(message = "Please select scheduled dates")
    private List<LocalDate> scheduledDates;

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public Long getFoodItemId() { return foodItemId; }
    public void setFoodItemId(Long foodItemId) { this.foodItemId = foodItemId; }

    public Integer getDurationDays() { return durationDays; }
    public void setDurationDays(Integer durationDays) { this.durationDays = durationDays; }

    public List<LocalDate> getScheduledDates() { return scheduledDates; }
    public void setScheduledDates(List<LocalDate> scheduledDates) { this.scheduledDates = scheduledDates; }
}
