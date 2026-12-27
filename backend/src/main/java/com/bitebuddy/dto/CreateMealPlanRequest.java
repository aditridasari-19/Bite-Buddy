package com.bitebuddy.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;

public class CreateMealPlanRequest {

    @NotNull(message = "User ID is required")
    private Long userId;

    // Single-meal mode (optional when `days` list is provided)
    private Long foodItemId;

    private Integer durationDays;

    private List<LocalDate> scheduledDates;

    // Unified multi-meal mode: each scheduled day can have its own food item
    private List<DaySelection> days;

    public static class DaySelection {
        @NotNull
        private LocalDate scheduledDate;

        @NotNull
        private Long foodItemId;

        public LocalDate getScheduledDate() { return scheduledDate; }
        public void setScheduledDate(LocalDate scheduledDate) { this.scheduledDate = scheduledDate; }

        public Long getFoodItemId() { return foodItemId; }
        public void setFoodItemId(Long foodItemId) { this.foodItemId = foodItemId; }
    }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public Long getFoodItemId() { return foodItemId; }
    public void setFoodItemId(Long foodItemId) { this.foodItemId = foodItemId; }

    public Integer getDurationDays() { return durationDays; }
    public void setDurationDays(Integer durationDays) { this.durationDays = durationDays; }

    public List<LocalDate> getScheduledDates() { return scheduledDates; }
    public void setScheduledDates(List<LocalDate> scheduledDates) { this.scheduledDates = scheduledDates; }

    public List<DaySelection> getDays() { return days; }
    public void setDays(List<DaySelection> days) { this.days = days; }
}
