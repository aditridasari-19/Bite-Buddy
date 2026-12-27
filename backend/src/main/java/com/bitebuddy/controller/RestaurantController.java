package com.bitebuddy.controller;

import com.bitebuddy.entity.Category;
import com.bitebuddy.entity.FoodItem;
import com.bitebuddy.entity.Restaurant;
import com.bitebuddy.service.RestaurantService;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

// Handles public read APIs for restaurants, menus, food items, and categories.
@RestController
@RequestMapping("/api")
public class RestaurantController {

    private final RestaurantService restaurantService;

    public RestaurantController(RestaurantService restaurantService) {
        this.restaurantService = restaurantService;
    }

    @GetMapping("/restaurants")
    public List<Restaurant> getRestaurants(
            @RequestParam(defaultValue = "false") boolean openOnly,
            @RequestParam(required = false) String search) {
        return restaurantService.getRestaurants(openOnly, search);
    }

    @GetMapping("/restaurants/{id}")
    public Restaurant getRestaurant(@PathVariable Long id) {
        return restaurantService.getRestaurantById(id);
    }

    @GetMapping("/restaurants/{id}/menu")
    public List<FoodItem> getRestaurantMenu(@PathVariable Long id) {
        return restaurantService.getMenuByRestaurant(id);
    }

    @GetMapping("/food")
    public List<FoodItem> getFoodItems(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Boolean specialsOnly) {
        return restaurantService.getFoodItems(search, category, maxPrice, specialsOnly);
    }

    @GetMapping("/food/{id}")
    public FoodItem getFoodItem(@PathVariable Long id) {
        return restaurantService.getFoodById(id);
    }

    @GetMapping("/categories")
    public List<Category> getCategories() {
        return restaurantService.getCategories();
    }
}
