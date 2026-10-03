package com.campuscare.modules.assignment.service;

import com.campuscare.common.dto.PageResponse;
import com.campuscare.common.exception.InvalidRequestException;
import com.campuscare.common.exception.ResourceNotFoundException;
import com.campuscare.modules.academic.domain.Subject;
import com.campuscare.modules.academic.repository.SubjectRepository;
import com.campuscare.modules.assignment.domain.Assignment;
import com.campuscare.modules.assignment.domain.AssignmentStatus;
import com.campuscare.modules.assignment.domain.AssignmentSubmission;
import com.campuscare.modules.assignment.domain.SubmissionStatus;
import com.campuscare.modules.assignment.dto.AssignmentDto;
import com.campuscare.modules.assignment.repository.AssignmentRepository;
import com.campuscare.modules.assignment.repository.AssignmentSubmissionRepository;
import com.campuscare.modules.audit.service.AuditLogService;
import com.campuscare.modules.user.domain.Role;
import com.campuscare.modules.user.domain.User;
import com.campuscare.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AssignmentService {

    private final AssignmentRepository assignmentRepository;
    private final AssignmentSubmissionRepository submissionRepository;
    private final SubjectRepository subjectRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Transactional
    public AssignmentDto.Response createAssignment(Long facultyUserId, AssignmentDto.Request req) {
        Subject subject = subjectRepository.findById(req.getSubjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found: " + req.getSubjectId()));

        User faculty = userRepository.findById(facultyUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty not found: " + facultyUserId));

        if (faculty.getRole() != Role.ADMIN &&
                (subject.getFaculty() == null || !subject.getFaculty().getId().equals(facultyUserId))) {
            throw new InvalidRequestException("Faculty is not authorized to create assignments for this subject.");
        }

        Assignment assignment = Assignment.builder()
                .subject(subject)
                .faculty(faculty)
                .title(req.getTitle().trim())
                .description(req.getDescription())
                .deadline(req.getDeadline())
                .maxMarks(req.getMaxMarks())
                .attachmentUrl(req.getAttachmentUrl())
                .status(req.getStatus() != null ? req.getStatus() : AssignmentStatus.PUBLISHED)
                .build();

        Assignment saved = assignmentRepository.save(assignment);
        auditLogService.log("CREATE_ASSIGNMENT", "ASSIGNMENT", "Created assignment: " + saved.getTitle());
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public PageResponse<AssignmentDto.Response> getAssignmentsBySubject(Long subjectId, Pageable pageable) {
        Page<Assignment> page = assignmentRepository.findBySubjectId(subjectId, pageable);
        return PageResponse.from(page, page.getContent().stream().map(this::mapToResponse).toList());
    }

    @Transactional(readOnly = true)
    public AssignmentDto.Response getAssignmentById(Long id) {
        Assignment a = assignmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment not found: " + id));
        return mapToResponse(a);
    }

    @Transactional
    public AssignmentDto.SubmissionResponse submitAssignment(Long studentUserId, Long assignmentId, AssignmentDto.SubmissionRequest req) {
        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment not found: " + assignmentId));

        if (assignment.getStatus() == AssignmentStatus.CLOSED || assignment.getStatus() == AssignmentStatus.ARCHIVED) {
            throw new InvalidRequestException("This assignment is no longer accepting submissions.");
        }

        User student = userRepository.findById(studentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Student user not found: " + studentUserId));

        if (student.getRole() != Role.STUDENT) {
            throw new InvalidRequestException("Only students can submit assignments.");
        }

        SubmissionStatus status = LocalDateTime.now().isAfter(assignment.getDeadline())
                ? SubmissionStatus.LATE
                : SubmissionStatus.SUBMITTED;

        AssignmentSubmission submission = submissionRepository.findByAssignmentIdAndStudentId(assignmentId, studentUserId)
                .orElse(AssignmentSubmission.builder().assignment(assignment).student(student).build());

        submission.setSubmissionText(req.getSubmissionText());
        submission.setFileUrl(req.getFileUrl());
        submission.setFileName(req.getFileName());
        submission.setStatus(status);

        AssignmentSubmission saved = submissionRepository.save(submission);
        auditLogService.log("SUBMIT_ASSIGNMENT", "ASSIGNMENT",
                String.format("Student %d submitted assignment %d (Status: %s)", studentUserId, assignmentId, status));

        return mapToSubmissionResponse(saved);
    }

    @Transactional(readOnly = true)
    public PageResponse<AssignmentDto.SubmissionResponse> getSubmissionsForAssignment(Long facultyUserId, Long assignmentId, Pageable pageable) {
        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment not found: " + assignmentId));

        User faculty = userRepository.findById(facultyUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty user not found: " + facultyUserId));

        if (faculty.getRole() != Role.ADMIN && !assignment.getFaculty().getId().equals(facultyUserId)) {
            throw new InvalidRequestException("Only the assigned faculty can view assignment submissions.");
        }

        Page<AssignmentSubmission> page = submissionRepository.findByAssignmentId(assignmentId, pageable);
        return PageResponse.from(page, page.getContent().stream().map(this::mapToSubmissionResponse).toList());
    }

    @Transactional
    public AssignmentDto.SubmissionResponse gradeSubmission(Long facultyUserId, Long submissionId, AssignmentDto.GradeRequest req) {
        AssignmentSubmission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Submission not found: " + submissionId));

        Assignment assignment = submission.getAssignment();
        User faculty = userRepository.findById(facultyUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty user not found: " + facultyUserId));

        if (faculty.getRole() != Role.ADMIN && !assignment.getFaculty().getId().equals(facultyUserId)) {
            throw new InvalidRequestException("You are not authorized to grade submissions for this assignment.");
        }

        if (req.getObtainedMarks() > assignment.getMaxMarks()) {
            throw new InvalidRequestException("Obtained marks cannot exceed maximum marks (" + assignment.getMaxMarks() + ").");
        }

        submission.setObtainedMarks(req.getObtainedMarks());
        submission.setFeedback(req.getFeedback());
        submission.setStatus(SubmissionStatus.REVIEWED);
        submission.setReviewedAt(LocalDateTime.now());

        AssignmentSubmission saved = submissionRepository.save(submission);
        auditLogService.log("GRADE_ASSIGNMENT", "ASSIGNMENT",
                String.format("Graded submission %d with %d marks", submissionId, req.getObtainedMarks()));

        return mapToSubmissionResponse(saved);
    }

    @Transactional(readOnly = true)
    public AssignmentDto.SubmissionResponse getStudentSubmission(Long studentUserId, Long assignmentId) {
        AssignmentSubmission sub = submissionRepository.findByAssignmentIdAndStudentId(assignmentId, studentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("No submission found for this assignment."));
        return mapToSubmissionResponse(sub);
    }

    private AssignmentDto.Response mapToResponse(Assignment a) {
        return AssignmentDto.Response.builder()
                .id(a.getId())
                .subjectId(a.getSubject().getId())
                .subjectName(a.getSubject().getName())
                .subjectCode(a.getSubject().getCode())
                .facultyId(a.getFaculty().getId())
                .facultyEmail(a.getFaculty().getEmail())
                .title(a.getTitle())
                .description(a.getDescription())
                .deadline(a.getDeadline())
                .maxMarks(a.getMaxMarks())
                .attachmentUrl(a.getAttachmentUrl())
                .status(a.getStatus())
                .createdAt(a.getCreatedAt())
                .build();
    }

    private AssignmentDto.SubmissionResponse mapToSubmissionResponse(AssignmentSubmission s) {
        return AssignmentDto.SubmissionResponse.builder()
                .id(s.getId())
                .assignmentId(s.getAssignment().getId())
                .assignmentTitle(s.getAssignment().getTitle())
                .studentId(s.getStudent().getId())
                .studentEmail(s.getStudent().getEmail())
                .submissionText(s.getSubmissionText())
                .fileUrl(s.getFileUrl())
                .fileName(s.getFileName())
                .status(s.getStatus())
                .obtainedMarks(s.getObtainedMarks())
                .feedback(s.getFeedback())
                .submittedAt(s.getSubmittedAt())
                .reviewedAt(s.getReviewedAt())
                .build();
    }
}
