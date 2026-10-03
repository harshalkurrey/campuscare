package com.campuscare.modules.academic.repository;

import com.campuscare.modules.academic.domain.Course;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {
    Optional<Course> findByCodeIgnoreCase(String code);
    boolean existsByCodeIgnoreCase(String code);
    List<Course> findByDepartmentIdAndIsActiveTrue(Long departmentId);
    Page<Course> findByDepartmentId(Long departmentId, Pageable pageable);
}
