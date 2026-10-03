package com.campuscare.modules.attendance.repository;

import com.campuscare.modules.attendance.domain.AttendanceRecord;
import com.campuscare.modules.attendance.domain.AttendanceStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRecordRepository extends JpaRepository<AttendanceRecord, Long> {

    Optional<AttendanceRecord> findByStudentIdAndSubjectIdAndAttendanceDate(Long studentId, Long subjectId, LocalDate date);

    boolean existsByStudentIdAndSubjectIdAndAttendanceDate(Long studentId, Long subjectId, LocalDate date);

    Page<AttendanceRecord> findByStudentId(Long studentId, Pageable pageable);

    Page<AttendanceRecord> findByStudentIdAndSubjectId(Long studentId, Long subjectId, Pageable pageable);

    Page<AttendanceRecord> findBySubjectIdAndAttendanceDate(Long subjectId, LocalDate date, Pageable pageable);

    @Query("SELECT COUNT(a) FROM AttendanceRecord a WHERE a.student.id = :studentId")
    long countTotalClassesByStudent(@Param("studentId") Long studentId);

    @Query("SELECT COUNT(a) FROM AttendanceRecord a WHERE a.student.id = :studentId AND a.status = :status")
    long countByStudentAndStatus(@Param("studentId") Long studentId, @Param("status") AttendanceStatus status);

    @Query("SELECT a.subject.id, a.subject.name, a.subject.code, " +
           "COUNT(a), " +
           "SUM(CASE WHEN a.status = 'PRESENT' THEN 1 ELSE 0 END), " +
           "SUM(CASE WHEN a.status = 'ABSENT' THEN 1 ELSE 0 END) " +
           "FROM AttendanceRecord a " +
           "WHERE a.student.id = :studentId " +
           "GROUP BY a.subject.id, a.subject.name, a.subject.code")
    List<Object[]> getSubjectAnalyticsByStudent(@Param("studentId") Long studentId);
}
