package com.campuscare.modules.auth.repository;

import com.campuscare.modules.auth.domain.LoginHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LoginHistoryRepository extends JpaRepository<LoginHistory, Long> {
    List<LoginHistory> findTop10ByUserIdOrderByCreatedAtDesc(Long userId);
    List<LoginHistory> findTop10ByEmailAttemptedOrderByCreatedAtDesc(String emailAttempted);
}
