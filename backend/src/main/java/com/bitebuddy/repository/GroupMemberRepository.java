package com.bitebuddy.repository;

import com.bitebuddy.entity.GroupMember;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface GroupMemberRepository extends JpaRepository<GroupMember, Long> {
    List<GroupMember> findByGroupOrderId(Long groupOrderId);
    Optional<GroupMember> findByGroupOrderIdAndUserId(Long groupOrderId, Long userId);
    boolean existsByGroupOrderIdAndUserId(Long groupOrderId, Long userId);
    List<GroupMember> findByUserId(Long userId);
}
