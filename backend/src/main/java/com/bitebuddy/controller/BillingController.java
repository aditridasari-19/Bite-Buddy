package com.bitebuddy.controller;

import com.bitebuddy.service.BillingService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class BillingController {

    private final BillingService billingService;

    public BillingController(BillingService billingService) {
        this.billingService = billingService;
    }

    @GetMapping("/{id}/individual-bills")
    public Map<String, Object> getIndividualBills(
            @PathVariable Long id,
            @RequestParam(required = false) Long requesterId) {
        return billingService.getIndividualBills(id, requesterId);
    }

    @GetMapping("/{id}/individual-bills/{userId}")
    public Map<String, Object> getStudentInvoice(
            @PathVariable Long id,
            @PathVariable Long userId,
            @RequestParam(required = false) Long requesterId) {
        return billingService.getStudentInvoice(id, userId, requesterId);
    }

    @PutMapping("/{id}/payment-status")
    public Map<String, String> updatePaymentStatus(
            @PathVariable Long id,
            @RequestParam Long userId,
            @RequestParam(defaultValue = "MARKED_AS_PAID") String status) {
        return billingService.updatePaymentStatus(id, userId, status);
    }
}
