package com.bitebuddy.controller;

import com.bitebuddy.dto.AddGroupItemRequest;
import com.bitebuddy.dto.CreateGroupRequest;
import com.bitebuddy.entity.GroupJoinRequest;
import com.bitebuddy.entity.GroupOrder;
import com.bitebuddy.entity.Order;
import com.bitebuddy.entity.OrderItem;
import com.bitebuddy.service.GroupOrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/groups")
public class GroupOrderController {

    private final GroupOrderService groupOrderService;

    public GroupOrderController(GroupOrderService groupOrderService) {
        this.groupOrderService = groupOrderService;
    }

    @PostMapping
    public ResponseEntity<GroupOrder> createGroup(@Valid @RequestBody CreateGroupRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(groupOrderService.createGroup(request));
    }

    @GetMapping("/active")
    public List<Map<String, Object>> getActiveGroups(@RequestParam(required = false) String collegeName) {
        return groupOrderService.getActiveGroups(collegeName);
    }

    @GetMapping("/{id}")
    public Map<String, Object> getGroupRoom(@PathVariable Long id) {
        return groupOrderService.getGroupRoom(id);
    }

    @PostMapping("/{id}/join-request")
    public GroupJoinRequest requestToJoin(@PathVariable Long id, @RequestParam Long userId) {
        return groupOrderService.requestToJoin(id, userId);
    }

    @PutMapping("/{id}/requests/{requestId}/accept")
    public GroupJoinRequest acceptRequest(@PathVariable Long id,
                                          @PathVariable Long requestId,
                                          @RequestParam Long creatorId) {
        return groupOrderService.respondToRequest(id, requestId, creatorId, true);
    }

    @PutMapping("/{id}/requests/{requestId}/reject")
    public GroupJoinRequest rejectRequest(@PathVariable Long id,
                                          @PathVariable Long requestId,
                                          @RequestParam Long creatorId) {
        return groupOrderService.respondToRequest(id, requestId, creatorId, false);
    }

    @PostMapping("/{id}/items")
    public OrderItem addItem(@PathVariable Long id, @Valid @RequestBody AddGroupItemRequest request) {
        return groupOrderService.addItem(id, request);
    }

    @DeleteMapping("/{id}/items/{itemId}")
    public Map<String, String> removeItem(@PathVariable Long id,
                                          @PathVariable Long itemId,
                                          @RequestParam Long userId) {
        groupOrderService.removeItem(id, itemId, userId);
        return Map.of("message", "Item removed.");
    }

    @PutMapping("/{id}/close")
    public GroupOrder closeGroup(@PathVariable Long id, @RequestParam Long creatorId) {
        return groupOrderService.closeGroup(id, creatorId);
    }

    @PostMapping("/{id}/checkout")
    public Order checkoutGroup(@PathVariable Long id,
                               @RequestParam Long creatorId,
                               @RequestParam(required = false) String deliveryAddress) {
        return groupOrderService.checkoutGroup(id, creatorId, deliveryAddress);
    }
}
