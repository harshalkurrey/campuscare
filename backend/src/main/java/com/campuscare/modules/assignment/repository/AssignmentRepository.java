package com.campuscare.modules.assignment.repository;

import com.campuscare.modules.assignment.domain.Assignment;
import com.campuscare.modules.assignment.domain.AssignmentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
    Page<Assignment> findBySubjectId(Long subjectId, Pageable pageable);
    Page<Assignment> findBySubjectIdAndStatus(Long subjectId, AssignmentStatus status, Pageable pageable);
    List<Assignment> findByFacultyId(Long facultyId);
}
