package com.campuscare.modules.complaint.repository;

import com.campuscare.modules.complaint.domain.ComplaintCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ComplaintCategoryRepository extends JpaRepository<ComplaintCategory, Long> {
    Optional<ComplaintCategory> findByCode(String code);
    List<ComplaintCategory> findByActiveTrueOrderByNameAsc();
    boolean existsByCode(String code);
}
