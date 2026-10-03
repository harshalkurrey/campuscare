package com.campuscare.modules.academic.repository;

import com.campuscare.modules.academic.domain.Section;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SectionRepository extends JpaRepository<Section, Long> {
    List<Section> findByDepartmentIdAndSemester(Long departmentId, int semester);
    List<Section> findByDepartmentIdAndSemesterAndAcademicYear(Long departmentId, int semester, String academicYear);
    boolean existsByDepartmentIdAndSemesterAndNameAndAcademicYear(Long departmentId, int semester, String name, String academicYear);
}
