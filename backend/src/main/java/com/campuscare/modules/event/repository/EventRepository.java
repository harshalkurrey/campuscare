package com.campuscare.modules.event.repository;

import com.campuscare.modules.event.domain.Event;
import com.campuscare.modules.event.domain.EventCategory;
import com.campuscare.modules.event.domain.EventStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {

    @Query("SELECT e FROM Event e WHERE (:category IS NULL OR e.category = :category) " +
           "AND (:status IS NULL OR e.status = :status) " +
           "AND (:search IS NULL OR LOWER(e.title) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(e.venue) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Event> findEventsFiltered(
            @Param("category") EventCategory category,
            @Param("status") EventStatus status,
            @Param("search") String search,
            Pageable pageable
    );
}
