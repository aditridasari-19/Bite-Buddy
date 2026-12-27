package com.bitebuddy.repository;

import com.bitebuddy.entity.GroupJoinRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface GroupJoinRequestRepository extends JpaRepository<GroupJoinRequest, Long> {
    List<GroupJoinRequest> findByGroupOrderId(Long groupOrderId);
    Optional<GroupJoinRequest> findByGroupOrderIdAndRequesterIdAndStatus(Long groupOrderId, Long requesterId, String status);
    boolean existsByGroupOrderIdAndRequesterIdAndStatus(Long groupOrderId, Long requesterId, String status);
}
