package com.bitebuddy.repository;

import com.bitebuddy.entity.FoodItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.math.BigDecimal;
import java.util.List;

public interface FoodItemRepository extends JpaRepository<FoodItem, Long> {
    List<FoodItem> findByRestaurantId(Long restaurantId);
    List<FoodItem> findByCategoryNameIgnoreCase(String categoryName);
    List<FoodItem> findByNameContainingIgnoreCase(String name);
    List<FoodItem> findByPriceLessThanEqual(BigDecimal maxPrice);
    List<FoodItem> findByIsSpecialTrue();
}
