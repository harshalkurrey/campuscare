package com.campuscare.modules.academic.repository;

import com.campuscare.modules.academic.domain.Subject;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SubjectRepository extends JpaRepository<Subject, Long> {
    Optional<Subject> findByCodeAndDepartmentId(String code, Long departmentId);
    boolean existsByCodeAndDepartmentId(String code, Long departmentId);
    List<Subject> findByDepartmentIdAndSemesterAndIsActiveTrue(Long departmentId, int semester);
    List<Subject> findByFacultyIdAndIsActiveTrue(Long facultyId);
    Page<Subject> findByDepartmentId(Long departmentId, Pageable pageable);
    Page<Subject> findByDepartmentIdAndSemester(Long departmentId, int semester, Pageable pageable);
}
