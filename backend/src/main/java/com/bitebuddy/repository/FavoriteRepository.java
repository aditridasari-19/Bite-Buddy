package com.bitebuddy.repository;

import com.bitebuddy.entity.Favorite;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface FavoriteRepository extends JpaRepository<Favorite, Long> {
    List<Favorite> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<Favorite> findByUserIdAndRestaurantId(Long userId, Long restaurantId);
    Optional<Favorite> findByUserIdAndFoodItemId(Long userId, Long foodItemId);
}
