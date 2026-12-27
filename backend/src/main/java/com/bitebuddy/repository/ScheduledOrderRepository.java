package com.bitebuddy.repository;

import com.bitebuddy.entity.ScheduledOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;

public interface ScheduledOrderRepository extends JpaRepository<ScheduledOrder, Long> {
    List<ScheduledOrder> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<ScheduledOrder> findByStatusAndPreparationReleaseTimeLessThanEqual(String status, LocalDateTime now);
}
