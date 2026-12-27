package com.bitebuddy.service;

import com.bitebuddy.entity.Category;
import com.bitebuddy.entity.FoodItem;
import com.bitebuddy.entity.Restaurant;
import com.bitebuddy.exception.ResourceNotFoundException;
import com.bitebuddy.repository.CategoryRepository;
import com.bitebuddy.repository.FoodItemRepository;
import com.bitebuddy.repository.RestaurantRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class RestaurantService {

    private final RestaurantRepository restaurantRepository;
    private final FoodItemRepository foodItemRepository;
    private final CategoryRepository categoryRepository;

    public RestaurantService(RestaurantRepository restaurantRepository,
                             FoodItemRepository foodItemRepository,
                             CategoryRepository categoryRepository) {
        this.restaurantRepository = restaurantRepository;
        this.foodItemRepository = foodItemRepository;
        this.categoryRepository = categoryRepository;
    }

    public List<Restaurant> getRestaurants(boolean openOnly, String search) {
        if (search != null && !search.isBlank()) {
            return restaurantRepository.findByNameContainingIgnoreCaseOrCuisineContainingIgnoreCase(search, search);
        }
        if (openOnly) {
            return restaurantRepository.findByIsOpenTrue();
        }
        return restaurantRepository.findAll();
    }

    public Restaurant getRestaurantById(Long id) {
        return restaurantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found with id: " + id));
    }

    public List<FoodItem> getMenuByRestaurant(Long restaurantId) {
        // Verify restaurant exists first
        getRestaurantById(restaurantId);
        return foodItemRepository.findByRestaurantId(restaurantId);
    }

    public List<FoodItem> getFoodItems(String search, String category, BigDecimal maxPrice, Boolean specialsOnly) {
        if (Boolean.TRUE.equals(specialsOnly)) {
            return foodItemRepository.findByIsSpecialTrue();
        }
        if (maxPrice != null) {
            return foodItemRepository.findByPriceLessThanEqual(maxPrice);
        }
        if (category != null && !category.isBlank()) {
            return foodItemRepository.findByCategoryNameIgnoreCase(category);
        }
        if (search != null && !search.isBlank()) {
            return foodItemRepository.findByNameContainingIgnoreCase(search);
        }
        return foodItemRepository.findAll();
    }

    public FoodItem getFoodById(Long id) {
        return foodItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Food item not found with id: " + id));
    }

    public List<Category> getCategories() {
        return categoryRepository.findAll();
    }
}
