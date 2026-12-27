package com.bitebuddy.service;

import com.bitebuddy.dto.CreateScheduledOrderRequest;
import com.bitebuddy.entity.*;
import com.bitebuddy.exception.BadRequestException;
import com.bitebuddy.exception.ResourceNotFoundException;
import com.bitebuddy.repository.*;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.StringJoiner;

@Service
public class ScheduledOrderService {

    // Scheduling rules: minimum 30 mins in advance, maximum 5 hours from now
    private static final int MIN_ADVANCE_MINUTES = 30;
    private static final int MAX_ADVANCE_HOURS = 5;
    // Release order to restaurant 25 minutes before target delivery time (20-30 min buffer)
    private static final int PREP_BUFFER_MINUTES = 25;

    private final ScheduledOrderRepository scheduledOrderRepository;
    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;
    private final FoodItemRepository foodItemRepository;
    private final NotificationRepository notificationRepository;

    public ScheduledOrderService(ScheduledOrderRepository scheduledOrderRepository,
                                 UserRepository userRepository,
                                 RestaurantRepository restaurantRepository,
                                 FoodItemRepository foodItemRepository,
                                 NotificationRepository notificationRepository) {
        this.scheduledOrderRepository = scheduledOrderRepository;
        this.userRepository = userRepository;
        this.restaurantRepository = restaurantRepository;
        this.foodItemRepository = foodItemRepository;
        this.notificationRepository = notificationRepository;
    }

    @Transactional
    public ScheduledOrder createScheduledOrder(CreateScheduledOrderRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        Restaurant restaurant = restaurantRepository.findById(request.getRestaurantId())
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found."));

        if (!restaurant.isOpen()) {
            throw new BadRequestException("This restaurant is currently closed and cannot accept scheduled orders.");
        }

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime target = request.getScheduledDeliveryTime();

        if (target.isBefore(now)) {
            throw new BadRequestException("Cannot schedule a delivery in the past.");
        }
        if (target.isBefore(now.plusMinutes(MIN_ADVANCE_MINUTES))) {
            throw new BadRequestException("Please schedule at least 30 minutes in advance.");
        }
        if (target.isAfter(now.plusHours(MAX_ADVANCE_HOURS))) {
            throw new BadRequestException("TimeLock allows scheduling up to 5 hours from now.");
        }

        // Recalculate total on backend and build readable item summary
        BigDecimal totalAmount = BigDecimal.ZERO;
        StringJoiner summary = new StringJoiner(", ");

        for (CreateScheduledOrderRequest.ScheduledItemRequest itemReq : request.getItems()) {
            FoodItem food = foodItemRepository.findById(itemReq.getFoodItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("Food item not found."));

            if (!food.getRestaurant().getId().equals(restaurant.getId())) {
                throw new BadRequestException("All items must belong to " + restaurant.getName() + ".");
            }
            if (!food.isAvailable()) {
                throw new BadRequestException(food.getName() + " is currently unavailable.");
            }

            BigDecimal lineTotal = food.getPrice().multiply(BigDecimal.valueOf(itemReq.getQuantity()));
            totalAmount = totalAmount.add(lineTotal);
            summary.add(itemReq.getQuantity() + "x " + food.getName());
        }

        LocalDateTime releaseTime = target.minusMinutes(PREP_BUFFER_MINUTES);
        if (releaseTime.isBefore(now)) {
            releaseTime = now;
        }

        ScheduledOrder order = new ScheduledOrder();
        order.setUser(user);
        order.setRestaurant(restaurant);
        order.setFoodSummary(summary.toString());
        order.setDeliveryAddress(request.getDeliveryAddress().trim());
        order.setTotalAmount(totalAmount);
        order.setScheduledDeliveryTime(target);
        order.setPreparationReleaseTime(releaseTime);
        order.setStatus("SCHEDULED");

        return scheduledOrderRepository.save(order);
    }

    public List<ScheduledOrder> getMyScheduledOrders(Long userId) {
        return scheduledOrderRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public ScheduledOrder getById(Long id) {
        return scheduledOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Scheduled order not found."));
    }

    public ScheduledOrder cancelScheduledOrder(Long id, Long userId) {
        ScheduledOrder order = getById(id);
        if (!order.getUser().getId().equals(userId)) {
            throw new BadRequestException("You can only cancel your own scheduled orders.");
        }
        if (!"SCHEDULED".equals(order.getStatus())) {
            throw new BadRequestException("Only SCHEDULED orders can be cancelled before preparation starts.");
        }
        order.setStatus("CANCELLED");
        return scheduledOrderRepository.save(order);
    }

    // Runs every 30 seconds on the backend and releases scheduled orders
    // once their preparationReleaseTime has arrived.
    @Scheduled(fixedRate = 30000)
    @Transactional
    public void releaseDueScheduledOrders() {
        List<ScheduledOrder> dueOrders = scheduledOrderRepository
                .findByStatusAndPreparationReleaseTimeLessThanEqual("SCHEDULED", LocalDateTime.now());

        for (ScheduledOrder order : dueOrders) {
            order.setStatus("PLACED");
            scheduledOrderRepository.save(order);

            notificationRepository.save(new Notification(
                    order.getUser(),
                    "TimeLock Order Released!",
                    "Your scheduled order #" + order.getId() + " (" + order.getFoodSummary()
                            + ") has been sent to " + order.getRestaurant().getName() + " for preparation.",
                    null
            ));
        }
    }
}
