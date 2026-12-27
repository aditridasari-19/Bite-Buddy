package com.bitebuddy.service;

import com.bitebuddy.dto.CreateOrderRequest;
import com.bitebuddy.entity.FoodItem;
import com.bitebuddy.entity.Order;
import com.bitebuddy.entity.OrderItem;
import com.bitebuddy.entity.Restaurant;
import com.bitebuddy.entity.User;
import com.bitebuddy.exception.BadRequestException;
import com.bitebuddy.exception.ResourceNotFoundException;
import com.bitebuddy.repository.FoodItemRepository;
import com.bitebuddy.repository.OrderItemRepository;
import com.bitebuddy.repository.OrderRepository;
import com.bitebuddy.repository.RestaurantRepository;
import com.bitebuddy.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class OrderService {

    private static final BigDecimal FREE_DELIVERY_THRESHOLD = new BigDecimal("200");
    private static final BigDecimal STANDARD_DELIVERY_FEE = new BigDecimal("20");
    private static final Set<String> VALID_STATUSES = Set.of(
            "PLACED", "CONFIRMED", "PREPARING", "READY", "DELIVERED", "CANCELLED"
    );

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;
    private final FoodItemRepository foodItemRepository;

    public OrderService(OrderRepository orderRepository,
                        OrderItemRepository orderItemRepository,
                        UserRepository userRepository,
                        RestaurantRepository restaurantRepository,
                        FoodItemRepository foodItemRepository) {
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.userRepository = userRepository;
        this.restaurantRepository = restaurantRepository;
        this.foodItemRepository = foodItemRepository;
    }

    @Transactional
    public Map<String, Object> createOrder(CreateOrderRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        Restaurant restaurant = restaurantRepository.findById(request.getRestaurantId())
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found."));

        if (!restaurant.isOpen()) {
            throw new BadRequestException("This restaurant is currently closed.");
        }

        // Recalculate all prices on the backend so frontend values cannot be tampered with
        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal totalDiscount = BigDecimal.ZERO;
        List<OrderItem> preparedItems = new ArrayList<>();

        for (CreateOrderRequest.OrderItemRequest itemReq : request.getItems()) {
            FoodItem food = foodItemRepository.findById(itemReq.getFoodItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("Food item not found."));

            if (!food.isAvailable()) {
                throw new BadRequestException(food.getName() + " is currently unavailable.");
            }
            if (!food.getRestaurant().getId().equals(restaurant.getId())) {
                throw new BadRequestException("All items in an order must be from the same restaurant.");
            }

            BigDecimal qty = BigDecimal.valueOf(itemReq.getQuantity());
            BigDecimal itemSubtotal = food.getPrice().multiply(qty);
            BigDecimal itemDiscount = (food.getDailyDiscount() != null ? food.getDailyDiscount() : BigDecimal.ZERO).multiply(qty);

            subtotal = subtotal.add(itemSubtotal);
            totalDiscount = totalDiscount.add(itemDiscount);

            OrderItem orderItem = new OrderItem();
            orderItem.setFoodItem(food);
            orderItem.setAddedByUser(user);
            orderItem.setQuantity(itemReq.getQuantity());
            orderItem.setUnitPrice(food.getPrice());
            orderItem.setLineTotal(itemSubtotal.subtract(itemDiscount));
            orderItem.setPaymentStatus("PENDING");
            preparedItems.add(orderItem);
        }

        BigDecimal afterDiscount = subtotal.subtract(totalDiscount);
        BigDecimal deliveryCharge = afterDiscount.compareTo(FREE_DELIVERY_THRESHOLD) >= 0
                ? BigDecimal.ZERO
                : STANDARD_DELIVERY_FEE;
        BigDecimal finalAmount = afterDiscount.add(deliveryCharge);

        Order order = new Order();
        order.setUser(user);
        order.setRestaurant(restaurant);
        order.setDeliveryAddress(request.getDeliveryAddress().trim());
        order.setSubtotal(subtotal);
        order.setDiscountAmount(totalDiscount);
        order.setDeliveryCharge(deliveryCharge);
        order.setFinalAmount(finalAmount);
        order.setStatus("PLACED");
        order.setPaymentStatus("PENDING");

        Order savedOrder = orderRepository.save(order);

        for (OrderItem item : preparedItems) {
            item.setOrder(savedOrder);
            orderItemRepository.save(item);
        }

        return Map.of("order", savedOrder, "items", preparedItems);
    }

    public List<Order> getMyOrders(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public Map<String, Object> getOrderDetails(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found."));
        List<OrderItem> items = orderItemRepository.findByOrderId(orderId);
        return Map.of("order", order, "items", items);
    }

    public Order cancelOrder(Long orderId, Long userId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found."));

        // Only the owner of the order can cancel it
        if (!order.getUser().getId().equals(userId)) {
            throw new BadRequestException("You can only cancel your own orders.");
        }

        if (!order.getStatus().equals("PLACED") && !order.getStatus().equals("CONFIRMED")) {
            throw new BadRequestException("This order can no longer be cancelled.");
        }

        order.setStatus("CANCELLED");
        return orderRepository.save(order);
    }

    // Simple demo endpoint to move order statuses forward during presentation
    public Order updateStatus(Long orderId, String newStatus) {
        String normalized = newStatus.trim().toUpperCase();
        if (!VALID_STATUSES.contains(normalized)) {
            throw new BadRequestException("Invalid order status: " + newStatus);
        }
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found."));
        order.setStatus(normalized);
        return orderRepository.save(order);
    }
}
