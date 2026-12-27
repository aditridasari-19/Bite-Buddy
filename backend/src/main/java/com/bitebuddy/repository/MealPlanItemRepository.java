package com.bitebuddy.repository;

import com.bitebuddy.entity.MealPlanItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MealPlanItemRepository extends JpaRepository<MealPlanItem, Long> {
    List<MealPlanItem> findByMealPlanIdOrderByScheduledDateAsc(Long mealPlanId);
}
