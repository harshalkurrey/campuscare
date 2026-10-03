package com.campuscare.modules.marks.service;

import com.campuscare.common.dto.PageResponse;
import com.campuscare.common.exception.InvalidRequestException;
import com.campuscare.common.exception.ResourceNotFoundException;
import com.campuscare.modules.academic.domain.Subject;
import com.campuscare.modules.academic.repository.SubjectRepository;
import com.campuscare.modules.audit.service.AuditLogService;
import com.campuscare.modules.marks.domain.Mark;
import com.campuscare.modules.marks.dto.MarkDto;
import com.campuscare.modules.marks.repository.MarkRepository;
import com.campuscare.modules.user.domain.Role;
import com.campuscare.modules.user.domain.User;
import com.campuscare.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MarkService {

    private final MarkRepository markRepository;
    private final SubjectRepository subjectRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Transactional
    public MarkDto.Response recordMark(Long facultyUserId, MarkDto.EntryRequest req) {
        if (req.getObtainedMarks() > req.getMaxMarks()) {
            throw new InvalidRequestException("Obtained marks (" + req.getObtainedMarks() + ") cannot exceed max marks (" + req.getMaxMarks() + ").");
        }

        Subject subject = subjectRepository.findById(req.getSubjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found: " + req.getSubjectId()));

        User faculty = userRepository.findById(facultyUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty user not found: " + facultyUserId));

        if (faculty.getRole() != Role.ADMIN &&
                (subject.getFaculty() == null || !subject.getFaculty().getId().equals(facultyUserId))) {
            throw new InvalidRequestException("You are not authorized to enter marks for this subject.");
        }

        User student = userRepository.findById(req.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student user not found: " + req.getStudentId()));

        if (student.getRole() != Role.STUDENT) {
            throw new InvalidRequestException("User " + req.getStudentId() + " is not a student.");
        }

        Mark mark = markRepository.findByStudentIdAndSubjectIdAndAssessmentType(
                student.getId(), subject.getId(), req.getAssessmentType()
        ).orElse(Mark.builder()
                .student(student)
                .subject(subject)
                .faculty(faculty)
                .assessmentType(req.getAssessmentType())
                .build());

        mark.setFaculty(faculty);
        mark.setMaxMarks(req.getMaxMarks());
        mark.setObtainedMarks(req.getObtainedMarks());
        mark.setRemarks(req.getRemarks());

        Mark saved = markRepository.save(mark);
        auditLogService.log("RECORD_MARK", "MARKS",
                String.format("Entered %s mark (%.1f/%.1f) for student %d in subject %d",
                        req.getAssessmentType(), req.getObtainedMarks(), req.getMaxMarks(), student.getId(), subject.getId()));

        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<MarkDto.Response> getStudentMarks(Long studentId, Long subjectId) {
        List<Mark> marks;
        if (subjectId != null) {
            marks = markRepository.findByStudentIdAndSubjectId(studentId, subjectId);
        } else {
            marks = markRepository.findByStudentId(studentId);
        }
        return marks.stream().map(this::mapToResponse).toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<MarkDto.Response> getSubjectMarks(Long facultyUserId, Long subjectId, Pageable pageable) {
        Subject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found: " + subjectId));

        User faculty = userRepository.findById(facultyUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty not found: " + facultyUserId));

        if (faculty.getRole() != Role.ADMIN && (subject.getFaculty() == null || !subject.getFaculty().getId().equals(facultyUserId))) {
            throw new InvalidRequestException("You are not authorized to view marks for this subject.");
        }

        Page<Mark> page = markRepository.findBySubjectId(subjectId, pageable);
        return PageResponse.from(page, page.getContent().stream().map(this::mapToResponse).toList());
    }

    @Transactional(readOnly = true)
    public MarkDto.AcademicSummaryResponse getStudentAcademicSummary(Long studentId) {
        List<Mark> allMarks = markRepository.findByStudentId(studentId);

        double totalObtained = 0;
        double totalMax = 0;

        Map<Long, List<Mark>> bySubject = allMarks.stream()
                .collect(Collectors.groupingBy(m -> m.getSubject().getId()));

        List<MarkDto.SubjectMarksSummary> subjectSummaries = new ArrayList<>();

        for (Map.Entry<Long, List<Mark>> entry : bySubject.entrySet()) {
            List<Mark> subjectMarks = entry.getValue();
            Subject s = subjectMarks.get(0).getSubject();

            double subjObtained = subjectMarks.stream().mapToDouble(Mark::getObtainedMarks).sum();
            double subjMax = subjectMarks.stream().mapToDouble(Mark::getMaxMarks).sum();
            double subjPct = (subjMax > 0) ? (subjObtained / subjMax) * 100.0 : 0.0;

            totalObtained += subjObtained;
            totalMax += subjMax;

            subjectSummaries.add(MarkDto.SubjectMarksSummary.builder()
                    .subjectId(s.getId())
                    .subjectCode(s.getCode())
                    .subjectName(s.getName())
                    .credits(s.getCredits())
                    .obtainedMarks(subjObtained)
                    .maxMarks(subjMax)
                    .percentage(Math.round(subjPct * 100.0) / 100.0)
                    .assessments(subjectMarks.stream().map(this::mapToResponse).toList())
                    .build());
        }

        double aggregatePct = (totalMax > 0) ? (totalObtained / totalMax) * 100.0 : 0.0;
        double estimatedGpa = Math.min(10.0, aggregatePct / 9.5); // Standard UGC 10-point scale

        return MarkDto.AcademicSummaryResponse.builder()
                .studentId(studentId)
                .totalObtainedMarks(totalObtained)
                .totalMaxMarks(totalMax)
                .aggregatePercentage(Math.round(aggregatePct * 100.0) / 100.0)
                .estimatedGpa(Math.round(estimatedGpa * 100.0) / 100.0)
                .subjects(subjectSummaries)
                .build();
    }

    private MarkDto.Response mapToResponse(Mark m) {
        return MarkDto.Response.builder()
                .id(m.getId())
                .studentId(m.getStudent().getId())
                .studentEmail(m.getStudent().getEmail())
                .subjectId(m.getSubject().getId())
                .subjectName(m.getSubject().getName())
                .subjectCode(m.getSubject().getCode())
                .facultyId(m.getFaculty().getId())
                .assessmentType(m.getAssessmentType())
                .maxMarks(m.getMaxMarks())
                .obtainedMarks(m.getObtainedMarks())
                .remarks(m.getRemarks())
                .createdAt(m.getCreatedAt())
                .build();
    }
}
