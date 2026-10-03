package com.campuscare.modules.notice.repository;

import com.campuscare.modules.notice.domain.Notice;
import com.campuscare.modules.notice.domain.NoticeCategory;
import com.campuscare.modules.notice.domain.NoticePriority;
import com.campuscare.modules.notice.domain.TargetAudience;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;

@Repository
public interface NoticeRepository extends JpaRepository<Notice, Long> {

    @Query("SELECT n FROM Notice n WHERE n.isPublished = true " +
           "AND n.targetAudience IN :audiences " +
           "AND (:category IS NULL OR n.category = :category) " +
           "AND (:priority IS NULL OR n.priority = :priority) " +
           "AND (:departmentId IS NULL OR n.department.id = :departmentId OR n.department IS NULL) " +
           "AND (:search IS NULL OR LOWER(n.title) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(n.content) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Notice> findFeed(
            @Param("audiences") Collection<TargetAudience> audiences,
            @Param("category") NoticeCategory category,
            @Param("priority") NoticePriority priority,
            @Param("departmentId") Long departmentId,
            @Param("search") String search,
            Pageable pageable
    );

    Page<Notice> findAll(Pageable pageable);
}
