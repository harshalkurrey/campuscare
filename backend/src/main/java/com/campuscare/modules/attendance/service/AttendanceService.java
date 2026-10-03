package com.campuscare.modules.attendance.service;

import com.campuscare.common.dto.PageResponse;
import com.campuscare.common.exception.InvalidRequestException;
import com.campuscare.common.exception.ResourceNotFoundException;
import com.campuscare.modules.academic.domain.Subject;
import com.campuscare.modules.academic.repository.SubjectRepository;
import com.campuscare.modules.attendance.domain.AttendanceCorrection;
import com.campuscare.modules.attendance.domain.AttendanceRecord;
import com.campuscare.modules.attendance.domain.AttendanceStatus;
import com.campuscare.modules.attendance.domain.CorrectionStatus;
import com.campuscare.modules.attendance.dto.AttendanceDto;
import com.campuscare.modules.attendance.repository.AttendanceCorrectionRepository;
import com.campuscare.modules.attendance.repository.AttendanceRecordRepository;
import com.campuscare.modules.audit.service.AuditLogService;
import com.campuscare.modules.user.domain.Role;
import com.campuscare.modules.user.domain.User;
import com.campuscare.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AttendanceService {

    private final AttendanceRecordRepository attendanceRecordRepository;
    private final AttendanceCorrectionRepository correctionRepository;
    private final SubjectRepository subjectRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Transactional
    public AttendanceDto.RecordResponse markAttendance(Long facultyUserId, AttendanceDto.MarkRequest request) {
        Subject subject = subjectRepository.findById(request.getSubjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found: " + request.getSubjectId()));

        User faculty = userRepository.findById(facultyUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty not found: " + facultyUserId));

        // Faculty must be assigned to this subject or be an ADMIN
        if (faculty.getRole() != Role.ADMIN &&
                (subject.getFaculty() == null || !subject.getFaculty().getId().equals(facultyUserId))) {
            throw new InvalidRequestException("Faculty is not authorized to mark attendance for this subject.");
        }

        User student = userRepository.findById(request.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + request.getStudentId()));

        if (student.getRole() != Role.STUDENT) {
            throw new InvalidRequestException("User " + request.getStudentId() + " is not a student.");
        }

        // Check if attendance already exists for this student, subject, and date
        AttendanceRecord record = attendanceRecordRepository
                .findByStudentIdAndSubjectIdAndAttendanceDate(student.getId(), subject.getId(), request.getAttendanceDate())
                .orElse(null);

        if (record != null) {
            // Update existing entry
            record.setStatus(request.getStatus());
            record.setFaculty(faculty);
            if (request.getRemarks() != null) record.setRemarks(request.getRemarks());
        } else {
            // Create new record
            record = AttendanceRecord.builder()
                    .student(student)
                    .faculty(faculty)
                    .subject(subject)
                    .attendanceDate(request.getAttendanceDate())
                    .status(request.getStatus())
                    .remarks(request.getRemarks())
                    .build();
        }

        AttendanceRecord saved = attendanceRecordRepository.save(record);
        auditLogService.log("MARK_ATTENDANCE", "ATTENDANCE",
                String.format("Marked %s for student %d in subject %d on %s",
                        saved.getStatus(), student.getId(), subject.getId(), saved.getAttendanceDate()));

        return mapToRecordResponse(saved);
    }

    @Transactional(readOnly = true)
    public PageResponse<AttendanceDto.RecordResponse> getStudentAttendance(Long studentId, Long subjectId, Pageable pageable) {
        Page<AttendanceRecord> page;
        if (subjectId != null) {
            page = attendanceRecordRepository.findByStudentIdAndSubjectId(studentId, subjectId, pageable);
        } else {
            page = attendanceRecordRepository.findByStudentId(studentId, pageable);
        }
        return PageResponse.from(page, page.getContent().stream().map(this::mapToRecordResponse).toList());
    }

    @Transactional
    public AttendanceDto.CorrectionResponse submitCorrectionRequest(Long studentId, AttendanceDto.CorrectionRequest request) {
        AttendanceRecord record = attendanceRecordRepository.findById(request.getAttendanceId())
                .orElseThrow(() -> new ResourceNotFoundException("Attendance record not found: " + request.getAttendanceId()));

        if (!record.getStudent().getId().equals(studentId)) {
            throw new InvalidRequestException("You can only request corrections for your own attendance records.");
        }

        AttendanceCorrection correction = AttendanceCorrection.builder()
                .attendanceRecord(record)
                .student(record.getStudent())
                .requestedStatus(request.getRequestedStatus())
                .reason(request.getReason().trim())
                .status(CorrectionStatus.PENDING)
                .build();

        AttendanceCorrection saved = correctionRepository.save(correction);
        auditLogService.log("REQUEST_ATTENDANCE_CORRECTION", "ATTENDANCE",
                "Correction requested for attendance record: " + record.getId());

        return mapToCorrectionResponse(saved);
    }

    @Transactional
    public AttendanceDto.CorrectionResponse reviewCorrection(Long reviewerUserId, Long correctionId, AttendanceDto.CorrectionReviewRequest req) {
        AttendanceCorrection corr = correctionRepository.findById(correctionId)
                .orElseThrow(() -> new ResourceNotFoundException("Correction request not found: " + correctionId));

        if (corr.getStatus() != CorrectionStatus.PENDING) {
            throw new InvalidRequestException("This request has already been reviewed.");
        }

        User reviewer = userRepository.findById(reviewerUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Reviewer user not found: " + reviewerUserId));

        corr.setStatus(req.getStatus());
        corr.setReviewedBy(reviewer);
        corr.setReviewComments(req.getReviewComments());
        corr.setReviewedAt(LocalDateTime.now());

        if (req.getStatus() == CorrectionStatus.APPROVED) {
            AttendanceRecord record = corr.getAttendanceRecord();
            record.setStatus(corr.getRequestedStatus());
            attendanceRecordRepository.save(record);
            auditLogService.log("APPROVE_ATTENDANCE_CORRECTION", "ATTENDANCE",
                    "Approved correction for attendance: " + record.getId());
        } else {
            auditLogService.log("REJECT_ATTENDANCE_CORRECTION", "ATTENDANCE",
                    "Rejected correction for attendance: " + corr.getAttendanceRecord().getId());
        }

        AttendanceCorrection saved = correctionRepository.save(corr);
        return mapToCorrectionResponse(saved);
    }

    @Transactional(readOnly = true)
    public AttendanceDto.OverallAnalyticsResponse getAttendanceAnalytics(Long studentId) {
        long totalClasses = attendanceRecordRepository.countTotalClassesByStudent(studentId);
        long presentCount = attendanceRecordRepository.countByStudentAndStatus(studentId, AttendanceStatus.PRESENT);
        long absentCount = attendanceRecordRepository.countByStudentAndStatus(studentId, AttendanceStatus.ABSENT);

        double overallPct = (totalClasses > 0) ? ((double) presentCount / totalClasses) * 100.0 : 0.0;

        List<Object[]> subjectData = attendanceRecordRepository.getSubjectAnalyticsByStudent(studentId);
        List<AttendanceDto.SubjectAnalyticsResponse> subjectAnalytics = new ArrayList<>();

        for (Object[] row : subjectData) {
            Long subjId = ((Number) row[0]).longValue();
            String subjName = (String) row[1];
            String subjCode = (String) row[2];
            long subTotal = ((Number) row[3]).longValue();
            long subPres = ((Number) row[4]).longValue();
            long subAbs = ((Number) row[5]).longValue();
            double subPct = (subTotal > 0) ? ((double) subPres / subTotal) * 100.0 : 0.0;

            subjectAnalytics.add(AttendanceDto.SubjectAnalyticsResponse.builder()
                    .subjectId(subjId)
                    .subjectCode(subjCode)
                    .subjectName(subjName)
                    .totalClasses(subTotal)
                    .presentCount(subPres)
                    .absentCount(subAbs)
                    .attendancePercentage(Math.round(subPct * 100.0) / 100.0)
                    .build());
        }

        return AttendanceDto.OverallAnalyticsResponse.builder()
                .totalClasses(totalClasses)
                .presentCount(presentCount)
                .absentCount(absentCount)
                .attendancePercentage(Math.round(overallPct * 100.0) / 100.0)
                .subjectAnalytics(subjectAnalytics)
                .build();
    }

    private AttendanceDto.RecordResponse mapToRecordResponse(AttendanceRecord r) {
        return AttendanceDto.RecordResponse.builder()
                .id(r.getId())
                .studentId(r.getStudent().getId())
                .studentEmail(r.getStudent().getEmail())
                .facultyId(r.getFaculty().getId())
                .subjectId(r.getSubject().getId())
                .subjectName(r.getSubject().getName())
                .subjectCode(r.getSubject().getCode())
                .attendanceDate(r.getAttendanceDate())
                .status(r.getStatus())
                .remarks(r.getRemarks())
                .createdAt(r.getCreatedAt())
                .build();
    }

    private AttendanceDto.CorrectionResponse mapToCorrectionResponse(AttendanceCorrection c) {
        return AttendanceDto.CorrectionResponse.builder()
                .id(c.getId())
                .attendanceId(c.getAttendanceRecord().getId())
                .studentId(c.getStudent().getId())
                .originalStatus(c.getAttendanceRecord().getStatus())
                .requestedStatus(c.getRequestedStatus())
                .reason(c.getReason())
                .status(c.getStatus())
                .reviewedById(c.getReviewedBy() != null ? c.getReviewedBy().getId() : null)
                .reviewComments(c.getReviewComments())
                .reviewedAt(c.getReviewedAt())
                .createdAt(c.getCreatedAt())
                .build();
    }
}
