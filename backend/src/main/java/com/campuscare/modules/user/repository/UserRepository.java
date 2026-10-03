package com.campuscare.modules.user.repository;

import com.campuscare.modules.user.domain.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    Optional<User> findByUuid(String uuid);
    boolean existsByEmailIgnoreCase(String email);
}
