package com.bitebuddy.service;

import com.bitebuddy.dto.AddGroupItemRequest;
import com.bitebuddy.dto.CreateGroupRequest;
import com.bitebuddy.entity.*;
import com.bitebuddy.exception.BadRequestException;
import com.bitebuddy.exception.ResourceNotFoundException;
import com.bitebuddy.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class GroupOrderService {

    private static final Set<Integer> ALLOWED_DURATIONS = Set.of(5, 10, 15, 20, 30);

    private final GroupOrderRepository groupOrderRepository;
    private final GroupMemberRepository groupMemberRepository;
    private final GroupJoinRequestRepository joinRequestRepository;
    private final NotificationRepository notificationRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;
    private final FoodItemRepository foodItemRepository;

    public GroupOrderService(GroupOrderRepository groupOrderRepository,
                             GroupMemberRepository groupMemberRepository,
                             GroupJoinRequestRepository joinRequestRepository,
                             NotificationRepository notificationRepository,
                             OrderRepository orderRepository,
                             OrderItemRepository orderItemRepository,
                             UserRepository userRepository,
                             RestaurantRepository restaurantRepository,
                             FoodItemRepository foodItemRepository) {
        this.groupOrderRepository = groupOrderRepository;
        this.groupMemberRepository = groupMemberRepository;
        this.joinRequestRepository = joinRequestRepository;
        this.notificationRepository = notificationRepository;
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.userRepository = userRepository;
        this.restaurantRepository = restaurantRepository;
        this.foodItemRepository = foodItemRepository;
    }

    // Simple predefined group discount rules (easy to edit for demo)
    public BigDecimal getDiscountPercent(BigDecimal subtotal) {
        if (subtotal.compareTo(new BigDecimal("800")) >= 0) return new BigDecimal("10");
        if (subtotal.compareTo(new BigDecimal("500")) >= 0) return new BigDecimal("5");
        if (subtotal.compareTo(new BigDecimal("300")) >= 0) return new BigDecimal("3");
        return BigDecimal.ZERO;
    }

    public BigDecimal calculateDiscountAmount(BigDecimal subtotal) {
        BigDecimal percent = getDiscountPercent(subtotal);
        return subtotal.multiply(percent)
                .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
    }

    // Checks stored expiryTime against server time so frontend timer can never be faked
    private void checkAndExpire(GroupOrder group) {
        if ("ACTIVE".equals(group.getStatus()) && LocalDateTime.now().isAfter(group.getExpiryTime())) {
            group.setStatus("EXPIRED");
            groupOrderRepository.save(group);
        }
    }

    private long getRemainingSeconds(GroupOrder group) {
        if (!"ACTIVE".equals(group.getStatus())) return 0;
        long seconds = Duration.between(LocalDateTime.now(), group.getExpiryTime()).getSeconds();
        return Math.max(0, seconds);
    }

    @Transactional
    public GroupOrder createGroup(CreateGroupRequest request) {
        User creator = userRepository.findById(request.getCreatorId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        Restaurant restaurant = restaurantRepository.findById(request.getRestaurantId())
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found."));

        if (!restaurant.isOpen()) {
            throw new BadRequestException("Cannot start a group order for a closed restaurant.");
        }

        int minutes = request.getDurationMinutes() != null ? request.getDurationMinutes() : 15;
        if (!ALLOWED_DURATIONS.contains(minutes)) {
            throw new BadRequestException("Duration must be 5, 10, 15, 20, or 30 minutes.");
        }

        GroupOrder group = new GroupOrder();
        group.setCreator(creator);
        group.setRestaurant(restaurant);
        group.setCollegeName(creator.getCollegeName());
        group.setStatus("ACTIVE");
        group.setExpiryTime(LocalDateTime.now().plusMinutes(minutes));

        GroupOrder saved = groupOrderRepository.save(group);

        // Creator is automatically the first member
        groupMemberRepository.save(new GroupMember(saved, creator));
        return saved;
    }

    public List<Map<String, Object>> getActiveGroups(String collegeName) {
        List<GroupOrder> groups = (collegeName != null && !collegeName.isBlank())
                ? groupOrderRepository.findByStatusAndCollegeNameIgnoreCaseOrderByCreatedAtDesc("ACTIVE", collegeName)
                : groupOrderRepository.findByStatus("ACTIVE");

        List<Map<String, Object>> result = new ArrayList<>();
        for (GroupOrder group : groups) {
            checkAndExpire(group);
            if (!"ACTIVE".equals(group.getStatus())) {
                continue;
            }
            List<OrderItem> items = orderItemRepository.findByGroupOrderId(group.getId());
            BigDecimal subtotal = items.stream()
                    .map(OrderItem::getLineTotal)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            Map<String, Object> row = new LinkedHashMap<>();
            row.put("group", group);
            row.put("memberCount", groupMemberRepository.findByGroupOrderId(group.getId()).size());
            row.put("combinedSubtotal", subtotal);
            row.put("discountPercent", getDiscountPercent(subtotal));
            row.put("remainingSeconds", getRemainingSeconds(group));
            result.add(row);
        }
        return result;
    }

    public Map<String, Object> getGroupRoom(Long groupId) {
        GroupOrder group = groupOrderRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group order not found."));
        checkAndExpire(group);

        List<GroupMember> members = groupMemberRepository.findByGroupOrderId(groupId);
        List<GroupJoinRequest> requests = joinRequestRepository.findByGroupOrderId(groupId);
        List<OrderItem> items = orderItemRepository.findByGroupOrderId(groupId);

        BigDecimal combinedSubtotal = items.stream()
                .map(OrderItem::getLineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal discountPercent = getDiscountPercent(combinedSubtotal);
        BigDecimal discountAmount = calculateDiscountAmount(combinedSubtotal);
        BigDecimal finalAmount = combinedSubtotal.subtract(discountAmount);

        Map<String, Object> room = new LinkedHashMap<>();
        room.put("group", group);
        room.put("remainingSeconds", getRemainingSeconds(group));
        room.put("members", members);
        room.put("joinRequests", requests);
        room.put("items", items);
        room.put("combinedSubtotal", combinedSubtotal);
        room.put("discountPercent", discountPercent);
        room.put("discountAmount", discountAmount);
        room.put("finalAmount", finalAmount);
        return room;
    }

    @Transactional
    public GroupJoinRequest requestToJoin(Long groupId, Long requesterId) {
        GroupOrder group = groupOrderRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group order not found."));
        checkAndExpire(group);

        if (!"ACTIVE".equals(group.getStatus())) {
            throw new BadRequestException("This group order is no longer accepting participants.");
        }

        User requester = userRepository.findById(requesterId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        if (!group.getCollegeName().equalsIgnoreCase(requester.getCollegeName())) {
            throw new BadRequestException("You can only join group orders from your own college.");
        }

        if (groupMemberRepository.existsByGroupOrderIdAndUserId(groupId, requesterId)) {
            throw new BadRequestException("You are already a member of this group.");
        }

        if (joinRequestRepository.existsByGroupOrderIdAndRequesterIdAndStatus(groupId, requesterId, "PENDING")) {
            throw new BadRequestException("You already have a pending join request for this group.");
        }

        GroupJoinRequest joinRequest = joinRequestRepository.save(new GroupJoinRequest(group, requester));

        // Notify the group creator in-app
        notificationRepository.save(new Notification(
                group.getCreator(),
                "New Group Join Request",
                requester.getName() + " (" + requester.getHostelName() + ") wants to join your "
                        + group.getRestaurant().getName() + " group order.",
                group.getId()
        ));

        return joinRequest;
    }

    @Transactional
    public GroupJoinRequest respondToRequest(Long groupId, Long requestId, Long creatorId, boolean accept) {
        GroupOrder group = groupOrderRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group order not found."));

        if (!group.getCreator().getId().equals(creatorId)) {
            throw new BadRequestException("Only the group creator can accept or reject requests.");
        }

        checkAndExpire(group);
        if (!"ACTIVE".equals(group.getStatus()) && accept) {
            throw new BadRequestException("This group order has expired or closed.");
        }

        GroupJoinRequest req = joinRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Join request not found."));

        if (!req.getGroupOrder().getId().equals(groupId)) {
            throw new BadRequestException("Request does not belong to this group.");
        }

        req.setStatus(accept ? "ACCEPTED" : "REJECTED");
        joinRequestRepository.save(req);

        if (accept && !groupMemberRepository.existsByGroupOrderIdAndUserId(groupId, req.getRequester().getId())) {
            groupMemberRepository.save(new GroupMember(group, req.getRequester()));
        }

        notificationRepository.save(new Notification(
                req.getRequester(),
                accept ? "Join Request Accepted!" : "Join Request Rejected",
                accept
                        ? "You can now add your food items to Group #" + groupId + " (" + group.getRestaurant().getName() + ")."
                        : "Your request to join Group #" + groupId + " was declined.",
                group.getId()
        ));

        return req;
    }

    @Transactional
    public OrderItem addItem(Long groupId, AddGroupItemRequest request) {
        GroupOrder group = groupOrderRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group order not found."));
        checkAndExpire(group);

        if (!"ACTIVE".equals(group.getStatus())) {
            throw new BadRequestException("This group order is no longer active.");
        }

        if (!groupMemberRepository.existsByGroupOrderIdAndUserId(groupId, request.getUserId())) {
            throw new BadRequestException("Only accepted group members can add items.");
        }

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        FoodItem food = foodItemRepository.findById(request.getFoodItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Food item not found."));

        if (!food.getRestaurant().getId().equals(group.getRestaurant().getId())) {
            throw new BadRequestException("Item must be from " + group.getRestaurant().getName() + ".");
        }
        if (!food.isAvailable()) {
            throw new BadRequestException(food.getName() + " is currently unavailable.");
        }

        OrderItem item = new OrderItem();
        item.setGroupOrder(group);
        item.setFoodItem(food);
        item.setAddedByUser(user);
        item.setQuantity(request.getQuantity());
        item.setUnitPrice(food.getPrice());
        item.setLineTotal(food.getPrice().multiply(BigDecimal.valueOf(request.getQuantity())));
        item.setPaymentStatus("PENDING");

        return orderItemRepository.save(item);
    }

    public void removeItem(Long groupId, Long itemId, Long userId) {
        OrderItem item = orderItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found."));

        if (item.getGroupOrder() == null || !item.getGroupOrder().getId().equals(groupId)) {
            throw new BadRequestException("Item does not belong to this group.");
        }

        // Users can ONLY remove their own items
        if (!item.getAddedByUser().getId().equals(userId)) {
            throw new BadRequestException("You cannot modify another student's items.");
        }

        orderItemRepository.delete(item);
    }

    public GroupOrder closeGroup(Long groupId, Long creatorId) {
        GroupOrder group = groupOrderRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group order not found."));
        if (!group.getCreator().getId().equals(creatorId)) {
            throw new BadRequestException("Only the group creator can close this group.");
        }
        group.setStatus("CLOSED");
        return groupOrderRepository.save(group);
    }

    @Transactional
    public Order checkoutGroup(Long groupId, Long creatorId, String deliveryAddress) {
        GroupOrder group = groupOrderRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group order not found."));
        if (!group.getCreator().getId().equals(creatorId)) {
            throw new BadRequestException("Only the group creator can submit the group order.");
        }
        if ("SUBMITTED".equals(group.getStatus())) {
            throw new BadRequestException("This group order has already been submitted.");
        }

        List<OrderItem> items = orderItemRepository.findByGroupOrderId(groupId);
        if (items.isEmpty()) {
            throw new BadRequestException("Add at least one item before checking out.");
        }

        BigDecimal subtotal = items.stream()
                .map(OrderItem::getLineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal discount = calculateDiscountAmount(subtotal);
        BigDecimal finalAmount = subtotal.subtract(discount);

        Order order = new Order();
        order.setUser(group.getCreator());
        order.setGroupOrder(group);
        order.setRestaurant(group.getRestaurant());
        order.setDeliveryAddress(
                deliveryAddress != null && !deliveryAddress.isBlank()
                        ? deliveryAddress.trim()
                        : group.getCreator().getDeliveryAddress()
        );
        order.setSubtotal(subtotal);
        order.setDiscountAmount(discount);
        order.setDeliveryCharge(BigDecimal.ZERO); // Free delivery on group orders
        order.setFinalAmount(finalAmount);
        order.setStatus("PLACED");
        order.setPaymentStatus("PENDING");

        Order savedOrder = orderRepository.save(order);

        for (OrderItem item : items) {
            item.setOrder(savedOrder);
            orderItemRepository.save(item);
        }

        group.setStatus("SUBMITTED");
        groupOrderRepository.save(group);

        return savedOrder;
    }
}
