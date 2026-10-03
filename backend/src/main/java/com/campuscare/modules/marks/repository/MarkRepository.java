package com.campuscare.modules.marks.repository;

import com.campuscare.modules.marks.domain.AssessmentType;
import com.campuscare.modules.marks.domain.Mark;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MarkRepository extends JpaRepository<Mark, Long> {
    Optional<Mark> findByStudentIdAndSubjectIdAndAssessmentType(Long studentId, Long subjectId, AssessmentType type);
    List<Mark> findByStudentId(Long studentId);
    List<Mark> findByStudentIdAndSubjectId(Long studentId, Long subjectId);
    Page<Mark> findBySubjectId(Long subjectId, Pageable pageable);
}
