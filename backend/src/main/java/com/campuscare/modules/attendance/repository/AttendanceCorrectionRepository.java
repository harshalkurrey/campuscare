package com.campuscare.modules.attendance.repository;

import com.campuscare.modules.attendance.domain.AttendanceCorrection;
import com.campuscare.modules.attendance.domain.CorrectionStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AttendanceCorrectionRepository extends JpaRepository<AttendanceCorrection, Long> {
    Page<AttendanceCorrection> findByStudentId(Long studentId, Pageable pageable);
    Page<AttendanceCorrection> findByStatus(CorrectionStatus status, Pageable pageable);
    List<AttendanceCorrection> findByAttendanceRecordSubjectFacultyIdAndStatus(Long facultyId, CorrectionStatus status);
}
