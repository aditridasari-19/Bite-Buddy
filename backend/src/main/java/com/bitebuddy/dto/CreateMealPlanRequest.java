package com.bitebuddy.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class CreateMealPlanRequest {

    @NotNull(message = "User ID is required")
    private Long userId;

    @NotNull(message = "Food item ID is required")
    private Long foodItemId;

    @NotNull(message = "Duration is required")
    private Integer durationDays;

    @NotEmpty(message = "Please select scheduled days")
    private List<DayEntry> days;

    public static class DayEntry {
        @NotNull
        private LocalDate scheduledDate;

        // Discount for this single day only (0 if no discount on this day)
        private BigDecimal dailyDiscount = BigDecimal.ZERO;

        public LocalDate getScheduledDate() { return scheduledDate; }
        public void setScheduledDate(LocalDate scheduledDate) { this.scheduledDate = scheduledDate; }

        public BigDecimal getDailyDiscount() { return dailyDiscount; }
        public void setDailyDiscount(BigDecimal dailyDiscount) { this.dailyDiscount = dailyDiscount; }
    }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public Long getFoodItemId() { return foodItemId; }
    public void setFoodItemId(Long foodItemId) { this.foodItemId = foodItemId; }

    public Integer getDurationDays() { return durationDays; }
    public void setDurationDays(Integer durationDays) { this.durationDays = durationDays; }

    public List<DayEntry> getDays() { return days; }
    public void setDays(List<DayEntry> days) { this.days = days; }
}
