package com.bitebuddy.controller;

import com.bitebuddy.dto.CreateMealPlanRequest;
import com.bitebuddy.entity.MealPlan;
import com.bitebuddy.entity.MealPlanItem;
import com.bitebuddy.service.MealPlanService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/meal-plans")
public class MealPlanController {

    private final MealPlanService mealPlanService;

    public MealPlanController(MealPlanService mealPlanService) {
        this.mealPlanService = mealPlanService;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> createPlan(@Valid @RequestBody CreateMealPlanRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(mealPlanService.createMealPlan(request));
    }

    @GetMapping("/my-plans")
    public List<Map<String, Object>> getMyPlans(@RequestParam Long userId) {
        return mealPlanService.getMyPlans(userId);
    }

    @GetMapping("/{id}")
    public Map<String, Object> getPlanDetails(@PathVariable Long id) {
        return mealPlanService.getPlanDetails(id);
    }

    @PutMapping("/{id}/cancel")
    public MealPlan cancelPlan(@PathVariable Long id, @RequestParam Long userId) {
        return mealPlanService.cancelPlan(id, userId);
    }

    @PutMapping("/{planId}/items/{itemId}/cancel")
    public MealPlanItem cancelSingleDay(@PathVariable Long planId,
                                        @PathVariable Long itemId,
                                        @RequestParam Long userId) {
        return mealPlanService.cancelSingleDay(planId, itemId, userId);
    }

    @PutMapping("/{planId}/items/{itemId}/replace")
    public MealPlanItem replaceDayMeal(@PathVariable Long planId,
                                       @PathVariable Long itemId,
                                       @RequestParam Long foodItemId,
                                       @RequestParam Long userId) {
        return mealPlanService.replaceDayMeal(planId, itemId, foodItemId, userId);
    }
}
