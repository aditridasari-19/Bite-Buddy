package com.bitebuddy.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "meal_plan_items")
public class MealPlanItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "meal_plan_id", nullable = false)
    private MealPlan mealPlan;

    @Column(nullable = false)
    private LocalDate scheduledDate;

    // Regular price is stored separately and NEVER overwritten by the discount
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal originalPrice;

    // Discount specific to this single day only
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal dailyDiscount;

    // Formula: finalDailyPrice = originalPrice - dailyDiscount
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal finalDailyPrice;

    // Status values: SCHEDULED, CANCELLED, DELIVERED
    @Column(nullable = false)
    private String status = "SCHEDULED";

    public MealPlanItem() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public MealPlan getMealPlan() { return mealPlan; }
    public void setMealPlan(MealPlan mealPlan) { this.mealPlan = mealPlan; }

    public LocalDate getScheduledDate() { return scheduledDate; }
    public void setScheduledDate(LocalDate scheduledDate) { this.scheduledDate = scheduledDate; }

    public BigDecimal getOriginalPrice() { return originalPrice; }
    public void setOriginalPrice(BigDecimal originalPrice) { this.originalPrice = originalPrice; }

    public BigDecimal getDailyDiscount() { return dailyDiscount; }
    public void setDailyDiscount(BigDecimal dailyDiscount) { this.dailyDiscount = dailyDiscount; }

    public BigDecimal getFinalDailyPrice() { return finalDailyPrice; }
    public void setFinalDailyPrice(BigDecimal finalDailyPrice) { this.finalDailyPrice = finalDailyPrice; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
