package com.bitebuddy.controller;

import com.bitebuddy.entity.Favorite;
import com.bitebuddy.entity.FoodItem;
import com.bitebuddy.entity.Restaurant;
import com.bitebuddy.entity.User;
import com.bitebuddy.exception.ResourceNotFoundException;
import com.bitebuddy.repository.FavoriteRepository;
import com.bitebuddy.repository.FoodItemRepository;
import com.bitebuddy.repository.RestaurantRepository;
import com.bitebuddy.repository.UserRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/favorites")
public class FavoriteController {

    private final FavoriteRepository favoriteRepository;
    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;
    private final FoodItemRepository foodItemRepository;

    public FavoriteController(FavoriteRepository favoriteRepository,
                              UserRepository userRepository,
                              RestaurantRepository restaurantRepository,
                              FoodItemRepository foodItemRepository) {
        this.favoriteRepository = favoriteRepository;
        this.userRepository = userRepository;
        this.restaurantRepository = restaurantRepository;
        this.foodItemRepository = foodItemRepository;
    }

    @GetMapping
    public List<Favorite> getFavorites(@RequestParam Long userId) {
        return favoriteRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    @PostMapping("/restaurant")
    public Map<String, Object> toggleRestaurant(@RequestParam Long userId, @RequestParam Long restaurantId) {
        Optional<Favorite> existing = favoriteRepository.findByUserIdAndRestaurantId(userId, restaurantId);
        if (existing.isPresent()) {
            favoriteRepository.delete(existing.get());
            return Map.of("favorited", false, "message", "Removed restaurant from favorites.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found."));

        Favorite fav = new Favorite();
        fav.setUser(user);
        fav.setRestaurant(restaurant);
        favoriteRepository.save(fav);
        return Map.of("favorited", true, "message", "Added restaurant to favorites.");
    }

    @PostMapping("/food")
    public Map<String, Object> toggleFood(@RequestParam Long userId, @RequestParam Long foodItemId) {
        Optional<Favorite> existing = favoriteRepository.findByUserIdAndFoodItemId(userId, foodItemId);
        if (existing.isPresent()) {
            favoriteRepository.delete(existing.get());
            return Map.of("favorited", false, "message", "Removed food item from favorites.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        FoodItem food = foodItemRepository.findById(foodItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Food item not found."));

        Favorite fav = new Favorite();
        fav.setUser(user);
        fav.setFoodItem(food);
        favoriteRepository.save(fav);
        return Map.of("favorited", true, "message", "Added food item to favorites.");
    }
}
