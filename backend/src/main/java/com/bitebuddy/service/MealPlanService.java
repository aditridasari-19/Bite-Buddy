package com.bitebuddy.service;

import com.bitebuddy.dto.CreateMealPlanRequest;
import com.bitebuddy.entity.FoodItem;
import com.bitebuddy.entity.MealPlan;
import com.bitebuddy.entity.MealPlanItem;
import com.bitebuddy.entity.User;
import com.bitebuddy.exception.BadRequestException;
import com.bitebuddy.exception.ResourceNotFoundException;
import com.bitebuddy.repository.FoodItemRepository;
import com.bitebuddy.repository.MealPlanItemRepository;
import com.bitebuddy.repository.MealPlanRepository;
import com.bitebuddy.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Service
public class MealPlanService {

    private final MealPlanRepository mealPlanRepository;
    private final MealPlanItemRepository mealPlanItemRepository;
    private final UserRepository userRepository;
    private final FoodItemRepository foodItemRepository;

    public MealPlanService(MealPlanRepository mealPlanRepository,
                           MealPlanItemRepository mealPlanItemRepository,
                           UserRepository userRepository,
                           FoodItemRepository foodItemRepository) {
        this.mealPlanRepository = mealPlanRepository;
        this.mealPlanItemRepository = mealPlanItemRepository;
        this.userRepository = userRepository;
        this.foodItemRepository = foodItemRepository;
    }

    @Transactional
    public Map<String, Object> createMealPlan(CreateMealPlanRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        // Normalize both multi-meal `days` mode and legacy single-meal `scheduledDates` mode
        List<MealPlanItem> itemsToSave = new ArrayList<>();
        BigDecimal finalTotal = BigDecimal.ZERO;
        FoodItem primaryFood = null;

        if (request.getDays() != null && !request.getDays().isEmpty()) {
            for (CreateMealPlanRequest.DaySelection selection : request.getDays()) {
                if (selection.getScheduledDate().isBefore(LocalDate.now())) {
                    throw new BadRequestException("MealPass dates cannot be in the past.");
                }
                FoodItem food = foodItemRepository.findById(selection.getFoodItemId())
                        .orElseThrow(() -> new ResourceNotFoundException("Food item not found."));
                if (primaryFood == null) {
                    primaryFood = food;
                }

                MealPlanItem item = new MealPlanItem();
                item.setFoodItem(food);
                item.setScheduledDate(selection.getScheduledDate());
                item.setDailyPrice(food.getPrice());
                item.setStatus("SCHEDULED");
                itemsToSave.add(item);

                finalTotal = finalTotal.add(food.getPrice());
            }
        } else {
            if (request.getFoodItemId() == null || request.getScheduledDates() == null || request.getScheduledDates().isEmpty()) {
                throw new BadRequestException("Please select at least one meal and date for your MealPass.");
            }
            primaryFood = foodItemRepository.findById(request.getFoodItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("Food item not found."));

            for (LocalDate date : request.getScheduledDates()) {
                if (date.isBefore(LocalDate.now())) {
                    throw new BadRequestException("MealPass dates cannot be in the past.");
                }
                MealPlanItem item = new MealPlanItem();
                item.setFoodItem(primaryFood);
                item.setScheduledDate(date);
                item.setDailyPrice(primaryFood.getPrice());
                item.setStatus("SCHEDULED");
                itemsToSave.add(item);

                finalTotal = finalTotal.add(primaryFood.getPrice());
            }
        }

        MealPlan plan = new MealPlan();
        plan.setUser(user);
        plan.setRestaurant(primaryFood.getRestaurant());
        plan.setFoodItem(primaryFood);
        plan.setDurationDays(itemsToSave.size());
        plan.setDailyPrice(primaryFood.getPrice());
        plan.setFinalTotal(finalTotal);
        plan.setStatus("ACTIVE");

        MealPlan savedPlan = mealPlanRepository.save(plan);

        for (MealPlanItem item : itemsToSave) {
            item.setMealPlan(savedPlan);
            mealPlanItemRepository.save(item);
        }

        return Map.of("plan", savedPlan, "items", itemsToSave);
    }

    public List<Map<String, Object>> getMyPlans(Long userId) {
        List<MealPlan> plans = mealPlanRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<Map<String, Object>> result = new ArrayList<>();
        for (MealPlan plan : plans) {
            List<MealPlanItem> items = mealPlanItemRepository.findByMealPlanIdOrderByScheduledDateAsc(plan.getId());
            result.add(Map.of("plan", plan, "items", items));
        }
        return result;
    }

    public Map<String, Object> getPlanDetails(Long planId) {
        MealPlan plan = mealPlanRepository.findById(planId)
                .orElseThrow(() -> new ResourceNotFoundException("Meal plan not found."));
        List<MealPlanItem> items = mealPlanItemRepository.findByMealPlanIdOrderByScheduledDateAsc(planId);
        return Map.of("plan", plan, "items", items);
    }

    @Transactional
    public MealPlan cancelPlan(Long planId, Long userId) {
        MealPlan plan = mealPlanRepository.findById(planId)
                .orElseThrow(() -> new ResourceNotFoundException("Meal plan not found."));

        if (!plan.getUser().getId().equals(userId)) {
            throw new BadRequestException("You can only cancel your own meal plans.");
        }

        plan.setStatus("CANCELLED");
        List<MealPlanItem> items = mealPlanItemRepository.findByMealPlanIdOrderByScheduledDateAsc(planId);
        for (MealPlanItem item : items) {
            if ("SCHEDULED".equals(item.getStatus()) && !item.getScheduledDate().isBefore(LocalDate.now())) {
                item.setStatus("CANCELLED");
                mealPlanItemRepository.save(item);
            }
        }
        return mealPlanRepository.save(plan);
    }

    @Transactional
    public MealPlanItem cancelSingleDay(Long planId, Long itemId, Long userId) {
        MealPlan plan = mealPlanRepository.findById(planId)
                .orElseThrow(() -> new ResourceNotFoundException("Meal plan not found."));

        if (!plan.getUser().getId().equals(userId)) {
            throw new BadRequestException("You can only modify your own meal plans.");
        }

        MealPlanItem item = mealPlanItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Scheduled meal day not found."));

        if (!item.getMealPlan().getId().equals(planId)) {
            throw new BadRequestException("This day does not belong to the selected plan.");
        }

        if (item.getScheduledDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("Cannot cancel a past meal day.");
        }

        item.setStatus("CANCELLED");
        mealPlanItemRepository.save(item);

        recalculatePlanTotal(plan);
        return item;
    }

    // Replace the meal on a specific day without cancelling the whole MealPass
    @Transactional
    public MealPlanItem replaceDayMeal(Long planId, Long itemId, Long foodItemId, Long userId) {
        MealPlan plan = mealPlanRepository.findById(planId)
                .orElseThrow(() -> new ResourceNotFoundException("Meal plan not found."));

        if (!plan.getUser().getId().equals(userId)) {
            throw new BadRequestException("You can only modify your own meal plans.");
        }

        MealPlanItem item = mealPlanItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Scheduled meal day not found."));

        if (!item.getMealPlan().getId().equals(planId)) {
            throw new BadRequestException("This day does not belong to the selected plan.");
        }

        FoodItem newFood = foodItemRepository.findById(foodItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Food item not found."));

        item.setFoodItem(newFood);
        item.setDailyPrice(newFood.getPrice());
        mealPlanItemRepository.save(item);

        recalculatePlanTotal(plan);
        return item;
    }

    private void recalculatePlanTotal(MealPlan plan) {
        List<MealPlanItem> allItems = mealPlanItemRepository.findByMealPlanIdOrderByScheduledDateAsc(plan.getId());
        BigDecimal total = BigDecimal.ZERO;
        int activeCount = 0;

        for (MealPlanItem i : allItems) {
            if (!"CANCELLED".equals(i.getStatus())) {
                total = total.add(i.getDailyPrice());
                activeCount += 1;
            }
        }

        plan.setFinalTotal(total);
        if (activeCount == 0) {
            plan.setStatus("CANCELLED");
        }
        mealPlanRepository.save(plan);
    }
}
