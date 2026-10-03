package com.campuscare.modules.user.service;

import com.campuscare.common.exception.ResourceNotFoundException;
import com.campuscare.modules.audit.service.AuditLogService;
import com.campuscare.modules.user.domain.FacultyProfile;
import com.campuscare.modules.user.domain.StudentProfile;
import com.campuscare.modules.user.domain.User;
import com.campuscare.modules.user.dto.FacultyProfileDto;
import com.campuscare.modules.user.dto.StudentProfileDto;
import com.campuscare.modules.user.repository.FacultyProfileRepository;
import com.campuscare.modules.user.repository.StudentProfileRepository;
import com.campuscare.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final FacultyProfileRepository facultyProfileRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public StudentProfileDto.Response getStudentProfile(Long userId) {
        StudentProfile p = studentProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found for user: " + userId));

        return StudentProfileDto.Response.builder()
                .userId(userId)
                .rollNumber(p.getRollNumber())
                .firstName(p.getFirstName())
                .lastName(p.getLastName())
                .email(p.getUser().getEmail())
                .phoneNumber(p.getPhoneNumber())
                .department(p.getDepartment())
                .sectionName(p.getSectionName())
                .currentSemester(p.getCurrentSemester())
                .profileImageUrl(p.getProfileImageUrl())
                .academicStatus(p.getAcademicStatus())
                .createdAt(p.getCreatedAt())
                .build();
    }

    @Transactional
    public StudentProfileDto.Response updateStudentProfile(Long userId, StudentProfileDto.UpdateRequest req) {
        StudentProfile p = studentProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found for user: " + userId));

        p.setFirstName(req.getFirstName().trim());
        p.setLastName(req.getLastName().trim());
        if (req.getPhoneNumber() != null) p.setPhoneNumber(req.getPhoneNumber().trim());
        if (req.getDepartment() != null) p.setDepartment(req.getDepartment().trim());
        if (req.getSectionName() != null) p.setSectionName(req.getSectionName().trim());
        if (req.getCurrentSemester() != null) p.setCurrentSemester(req.getCurrentSemester());
        if (req.getProfileImageUrl() != null) p.setProfileImageUrl(req.getProfileImageUrl().trim());

        StudentProfile saved = studentProfileRepository.save(p);
        auditLogService.log("UPDATE_STUDENT_PROFILE", "USER", "Updated profile for user: " + userId);
        return getStudentProfile(saved.getUser().getId());
    }

    @Transactional(readOnly = true)
    public FacultyProfileDto.Response getFacultyProfile(Long userId) {
        FacultyProfile p = facultyProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty profile not found for user: " + userId));

        return FacultyProfileDto.Response.builder()
                .userId(userId)
                .employeeCode(p.getEmployeeCode())
                .firstName(p.getFirstName())
                .lastName(p.getLastName())
                .email(p.getUser().getEmail())
                .phoneNumber(p.getPhoneNumber())
                .department(p.getDepartment())
                .designation(p.getDesignation())
                .profileImageUrl(p.getProfileImageUrl())
                .createdAt(p.getCreatedAt())
                .build();
    }

    @Transactional
    public FacultyProfileDto.Response updateFacultyProfile(Long userId, FacultyProfileDto.UpdateRequest req) {
        FacultyProfile p = facultyProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty profile not found for user: " + userId));

        p.setFirstName(req.getFirstName().trim());
        p.setLastName(req.getLastName().trim());
        if (req.getPhoneNumber() != null) p.setPhoneNumber(req.getPhoneNumber().trim());
        if (req.getDepartment() != null) p.setDepartment(req.getDepartment().trim());
        if (req.getDesignation() != null) p.setDesignation(req.getDesignation().trim());
        if (req.getProfileImageUrl() != null) p.setProfileImageUrl(req.getProfileImageUrl().trim());

        FacultyProfile saved = facultyProfileRepository.save(p);
        auditLogService.log("UPDATE_FACULTY_PROFILE", "USER", "Updated profile for user: " + userId);
        return getFacultyProfile(saved.getUser().getId());
    }
}
