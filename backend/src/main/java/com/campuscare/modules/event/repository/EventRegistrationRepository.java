package com.campuscare.modules.event.repository;

import com.campuscare.modules.event.domain.EventRegistration;
import com.campuscare.modules.event.domain.RegistrationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EventRegistrationRepository extends JpaRepository<EventRegistration, Long> {
    Optional<EventRegistration> findByEventIdAndStudentId(Long eventId, Long studentId);
    boolean existsByEventIdAndStudentIdAndStatus(Long eventId, Long studentId, RegistrationStatus status);
    long countByEventIdAndStatus(Long eventId, RegistrationStatus status);
    Page<EventRegistration> findByStudentId(Long studentId, Pageable pageable);
}
