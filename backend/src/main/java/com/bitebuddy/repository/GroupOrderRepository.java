package com.bitebuddy.repository;

import com.bitebuddy.entity.GroupOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GroupOrderRepository extends JpaRepository<GroupOrder, Long> {
    List<GroupOrder> findByStatusOrderByCreatedAtDesc(String status);
    List<GroupOrder> findByCreatorIdOrderByCreatedAtDesc(Long creatorId);
}
