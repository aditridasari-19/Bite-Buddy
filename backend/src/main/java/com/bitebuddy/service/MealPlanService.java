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

    private static final Set<Integer> ALLOWED_DURATIONS = Set.of(3, 5, 7);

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

        FoodItem food = foodItemRepository.findById(request.getFoodItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Food item not found."));

        if (!ALLOWED_DURATIONS.contains(request.getDurationDays())) {
            throw new BadRequestException("MealPass duration must be 3, 5, or 7 days.");
        }

        if (request.getDays().size() != request.getDurationDays()) {
            throw new BadRequestException("Please provide exactly " + request.getDurationDays() + " scheduled days.");
        }

        // Always read regular price from the database; never overwrite it with a discount
        BigDecimal regularPrice = food.getPrice();
        BigDecimal originalTotal = BigDecimal.ZERO;
        BigDecimal totalDiscount = BigDecimal.ZERO;
        BigDecimal finalTotal = BigDecimal.ZERO;

        List<MealPlanItem> itemsToSave = new ArrayList<>();

        for (CreateMealPlanRequest.DayEntry day : request.getDays()) {
            if (day.getScheduledDate().isBefore(LocalDate.now())) {
                throw new BadRequestException("MealPass dates cannot be in the past.");
            }

            // Clamp daily discount between 0 and regularPrice
            BigDecimal discount = day.getDailyDiscount() != null ? day.getDailyDiscount() : BigDecimal.ZERO;
            if (discount.compareTo(BigDecimal.ZERO) < 0) {
                discount = BigDecimal.ZERO;
            }
            if (discount.compareTo(regularPrice) > 0) {
                discount = regularPrice;
            }

            // Core MealPass formula: Daily Payable = Regular Price - Daily Discount
            BigDecimal dailyPayable = regularPrice.subtract(discount);

            originalTotal = originalTotal.add(regularPrice);
            totalDiscount = totalDiscount.add(discount);
            finalTotal = finalTotal.add(dailyPayable);

            MealPlanItem planItem = new MealPlanItem();
            planItem.setScheduledDate(day.getScheduledDate());
            planItem.setOriginalPrice(regularPrice);
            planItem.setDailyDiscount(discount);
            planItem.setFinalDailyPrice(dailyPayable);
            planItem.setStatus("SCHEDULED");
            itemsToSave.add(planItem);
        }

        MealPlan plan = new MealPlan();
        plan.setUser(user);
        plan.setRestaurant(food.getRestaurant());
        plan.setFoodItem(food);
        plan.setDurationDays(request.getDurationDays());
        plan.setOriginalTotal(originalTotal);
        plan.setTotalDiscount(totalDiscount);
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

        // Recalculate active totals
        List<MealPlanItem> allItems = mealPlanItemRepository.findByMealPlanIdOrderByScheduledDateAsc(planId);
        BigDecimal orig = BigDecimal.ZERO;
        BigDecimal disc = BigDecimal.ZERO;
        BigDecimal fin = BigDecimal.ZERO;
        boolean anyActive = false;

        for (MealPlanItem i : allItems) {
            if (!"CANCELLED".equals(i.getStatus())) {
                orig = orig.add(i.getOriginalPrice());
                disc = disc.add(i.getDailyDiscount());
                fin = fin.add(i.getFinalDailyPrice());
                anyActive = true;
            }
        }

        plan.setOriginalTotal(orig);
        plan.setTotalDiscount(disc);
        plan.setFinalTotal(fin);
        if (!anyActive) {
            plan.setStatus("CANCELLED");
        }
        mealPlanRepository.save(plan);

        return item;
    }
}
