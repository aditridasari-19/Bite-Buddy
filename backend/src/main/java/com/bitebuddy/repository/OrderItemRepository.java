package com.bitebuddy.repository;

import com.bitebuddy.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    List<OrderItem> findByOrderId(Long orderId);
    List<OrderItem> findByGroupOrderId(Long groupOrderId);
    List<OrderItem> findByGroupOrderIdAndAddedByUserId(Long groupOrderId, Long userId);
}
