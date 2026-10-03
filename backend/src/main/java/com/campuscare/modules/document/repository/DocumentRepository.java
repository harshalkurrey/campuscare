package com.campuscare.modules.document.repository;

import com.campuscare.modules.document.domain.DocumentCategory;
import com.campuscare.modules.document.domain.DocumentEntity;
import com.campuscare.modules.notice.domain.TargetAudience;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;

@Repository
public interface DocumentRepository extends JpaRepository<DocumentEntity, Long> {

    @Query("SELECT d FROM DocumentEntity d WHERE d.targetAudience IN :audiences " +
           "AND (:category IS NULL OR d.category = :category) " +
           "AND (:departmentId IS NULL OR d.department.id = :departmentId OR d.department IS NULL) " +
           "AND (:search IS NULL OR LOWER(d.title) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(d.fileName) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<DocumentEntity> findDocuments(
            @Param("audiences") Collection<TargetAudience> audiences,
            @Param("category") DocumentCategory category,
            @Param("departmentId") Long departmentId,
            @Param("search") String search,
            Pageable pageable
    );
}
