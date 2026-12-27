package com.bitebuddy.controller;

import com.bitebuddy.dto.CreateScheduledOrderRequest;
import com.bitebuddy.entity.ScheduledOrder;
import com.bitebuddy.service.ScheduledOrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/scheduled-orders")
public class ScheduledOrderController {

    private final ScheduledOrderService scheduledOrderService;

    public ScheduledOrderController(ScheduledOrderService scheduledOrderService) {
        this.scheduledOrderService = scheduledOrderService;
    }

    @PostMapping
    public ResponseEntity<ScheduledOrder> create(@Valid @RequestBody CreateScheduledOrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(scheduledOrderService.createScheduledOrder(request));
    }

    @GetMapping("/my-orders")
    public List<ScheduledOrder> getMyOrders(@RequestParam Long userId) {
        return scheduledOrderService.getMyScheduledOrders(userId);
    }

    @GetMapping("/{id}")
    public ScheduledOrder getById(@PathVariable Long id) {
        return scheduledOrderService.getById(id);
    }

    @PutMapping("/{id}/cancel")
    public ScheduledOrder cancel(@PathVariable Long id, @RequestParam Long userId) {
        return scheduledOrderService.cancelScheduledOrder(id, userId);
    }
}
