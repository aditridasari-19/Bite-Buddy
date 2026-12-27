package com.bitebuddy.controller;

import com.bitebuddy.dto.CreateOrderRequest;
import com.bitebuddy.entity.Order;
import com.bitebuddy.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> placeOrder(@Valid @RequestBody CreateOrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.createOrder(request));
    }

    @GetMapping("/my-orders")
    public List<Order> getMyOrders(@RequestParam Long userId) {
        return orderService.getMyOrders(userId);
    }

    @GetMapping("/{id}")
    public Map<String, Object> getOrderDetails(@PathVariable Long id) {
        return orderService.getOrderDetails(id);
    }

    @PutMapping("/{id}/cancel")
    public Order cancelOrder(@PathVariable Long id, @RequestParam Long userId) {
        return orderService.cancelOrder(id, userId);
    }

    @PutMapping("/{id}/status")
    public Order updateStatus(@PathVariable Long id, @RequestParam String status) {
        return orderService.updateStatus(id, status);
    }
}
