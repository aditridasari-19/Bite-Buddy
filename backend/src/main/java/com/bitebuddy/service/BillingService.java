package com.bitebuddy.service;

import com.bitebuddy.entity.Order;
import com.bitebuddy.entity.OrderItem;
import com.bitebuddy.entity.User;
import com.bitebuddy.exception.BadRequestException;
import com.bitebuddy.exception.ResourceNotFoundException;
import com.bitebuddy.repository.OrderItemRepository;
import com.bitebuddy.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Service
public class BillingService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;

    public BillingService(OrderRepository orderRepository, OrderItemRepository orderItemRepository) {
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
    }

    public Map<String, Object> getIndividualBills(Long orderId, Long requesterId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found."));

        List<OrderItem> allItems = orderItemRepository.findByOrderId(orderId);
        if (allItems.isEmpty()) {
            throw new BadRequestException("No items found for this order.");
        }

        boolean isOwnerOrCreator = requesterId == null || order.getUser().getId().equals(requesterId);

        // Group items by the student who added them
        Map<Long, List<OrderItem>> itemsByUser = new LinkedHashMap<>();
        for (OrderItem item : allItems) {
            Long studentId = item.getAddedByUser().getId();
            itemsByUser.computeIfAbsent(studentId, k -> new ArrayList<>()).add(item);
        }

        List<Map<String, Object>> invoices = new ArrayList<>();
        for (Map.Entry<Long, List<OrderItem>> entry : itemsByUser.entrySet()) {
            Long studentId = entry.getKey();

            // Non-creators can only see their own invoice
            if (!isOwnerOrCreator && !studentId.equals(requesterId)) {
                continue;
            }

            List<OrderItem> studentItems = entry.getValue();
            User student = studentItems.get(0).getAddedByUser();

            BigDecimal studentSubtotal = studentItems.stream()
                    .map(OrderItem::getLineTotal)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            // Proportional discount share:
            // discountShare = (studentSubtotal / orderSubtotal) * orderDiscount
            BigDecimal discountShare = BigDecimal.ZERO;
            if (order.getSubtotal().compareTo(BigDecimal.ZERO) > 0
                    && order.getDiscountAmount().compareTo(BigDecimal.ZERO) > 0) {
                discountShare = order.getDiscountAmount()
                        .multiply(studentSubtotal)
                        .divide(order.getSubtotal(), 2, RoundingMode.HALF_UP);
            }

            BigDecimal finalAmountDue = studentSubtotal.subtract(discountShare);
            boolean allPaid = studentItems.stream()
                    .allMatch(i -> "MARKED_AS_PAID".equals(i.getPaymentStatus()));

            Map<String, Object> invoice = new LinkedHashMap<>();
            invoice.put("userId", student.getId());
            invoice.put("studentName", student.getName());
            invoice.put("hostelName", student.getHostelName());
            invoice.put("restaurantName", order.getRestaurant().getName());
            invoice.put("orderId", order.getId());
            invoice.put("items", studentItems);
            invoice.put("subtotal", studentSubtotal);
            invoice.put("discountShare", discountShare);
            invoice.put("finalAmountDue", finalAmountDue);
            invoice.put("paymentStatus", allPaid ? "MARKED_AS_PAID" : "PENDING");
            invoices.add(invoice);
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("order", order);
        result.put("isCreator", isOwnerOrCreator);
        result.put("invoices", invoices);
        return result;
    }

    public Map<String, Object> getStudentInvoice(Long orderId, Long userId, Long requesterId) {
        Map<String, Object> all = getIndividualBills(orderId, requesterId);
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> invoices = (List<Map<String, Object>>) all.get("invoices");

        return invoices.stream()
                .filter(inv -> Objects.equals(inv.get("userId"), userId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found or access denied."));
    }

    // Demo-only status update: does NOT process real money
    @Transactional
    public Map<String, String> updatePaymentStatus(Long orderId, Long userId, String status) {
        String normalized = status.trim().toUpperCase();
        if (!normalized.equals("PENDING") && !normalized.equals("MARKED_AS_PAID")) {
            throw new BadRequestException("Status must be PENDING or MARKED_AS_PAID.");
        }

        List<OrderItem> items = orderItemRepository.findByOrderId(orderId);
        boolean found = false;
        for (OrderItem item : items) {
            if (item.getAddedByUser().getId().equals(userId)) {
                item.setPaymentStatus(normalized);
                orderItemRepository.save(item);
                found = true;
            }
        }

        if (!found) {
            throw new ResourceNotFoundException("No items found for this student in order #" + orderId);
        }

        return Map.of("message", "Demo payment status updated to " + normalized, "status", normalized);
    }
}
