package com.campuscare.modules.notice.service;

import com.campuscare.common.dto.PageResponse;
import com.campuscare.common.exception.ResourceNotFoundException;
import com.campuscare.modules.academic.domain.Department;
import com.campuscare.modules.academic.repository.DepartmentRepository;
import com.campuscare.modules.audit.service.AuditLogService;
import com.campuscare.modules.notice.domain.Notice;
import com.campuscare.modules.notice.domain.NoticeCategory;
import com.campuscare.modules.notice.domain.NoticePriority;
import com.campuscare.modules.notice.domain.TargetAudience;
import com.campuscare.modules.notice.dto.NoticeDto;
import com.campuscare.modules.notice.repository.NoticeRepository;
import com.campuscare.modules.user.domain.Role;
import com.campuscare.modules.user.domain.User;
import com.campuscare.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NoticeService {

    private final NoticeRepository noticeRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public PageResponse<NoticeDto.Response> getNoticeFeed(
            Role userRole,
            Long departmentId,
            NoticeCategory category,
            NoticePriority priority,
            String search,
            Pageable pageable
    ) {
        List<TargetAudience> audiences = new ArrayList<>();
        audiences.add(TargetAudience.ALL);
        if (userRole == Role.STUDENT) {
            audiences.add(TargetAudience.STUDENT);
        } else if (userRole == Role.FACULTY) {
            audiences.add(TargetAudience.FACULTY);
        } else if (userRole == Role.ADMIN) {
            audiences.add(TargetAudience.STUDENT);
            audiences.add(TargetAudience.FACULTY);
            audiences.add(TargetAudience.DEPARTMENT);
        }

        Page<Notice> page = noticeRepository.findFeed(
                audiences,
                category,
                priority,
                departmentId,
                (search != null && !search.isBlank()) ? search.trim() : null,
                pageable
        );

        return PageResponse.from(page, page.getContent().stream().map(this::mapToResponse).toList());
    }

    @Transactional(readOnly = true)
    public NoticeDto.Response getNoticeById(Long id) {
        Notice notice = noticeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notice not found with ID: " + id));
        return mapToResponse(notice);
    }

    @Transactional
    public NoticeDto.Response createNotice(Long authorUserId, NoticeDto.Request request) {
        User author = userRepository.findById(authorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Author user not found: " + authorUserId));

        Department dept = null;
        if (request.getDepartmentId() != null) {
            dept = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found: " + request.getDepartmentId()));
        }

        Notice notice = Notice.builder()
                .title(request.getTitle().trim())
                .content(request.getContent().trim())
                .category(request.getCategory())
                .priority(request.getPriority() != null ? request.getPriority() : NoticePriority.NORMAL)
                .targetAudience(request.getTargetAudience() != null ? request.getTargetAudience() : TargetAudience.ALL)
                .department(dept)
                .publishedBy(author)
                .isPublished(request.getIsPublished() != null ? request.getIsPublished() : true)
                .expiryDate(request.getExpiryDate())
                .build();

        Notice saved = noticeRepository.save(notice);
        auditLogService.log("CREATE_NOTICE", "NOTICE", "Published notice: " + saved.getTitle());
        return mapToResponse(saved);
    }

    @Transactional
    public NoticeDto.Response updateNotice(Long id, NoticeDto.Request request) {
        Notice notice = noticeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notice not found: " + id));

        notice.setTitle(request.getTitle().trim());
        notice.setContent(request.getContent().trim());
        notice.setCategory(request.getCategory());
        if (request.getPriority() != null) notice.setPriority(request.getPriority());
        if (request.getTargetAudience() != null) notice.setTargetAudience(request.getTargetAudience());
        if (request.getIsPublished() != null) notice.setPublished(request.getIsPublished());
        notice.setExpiryDate(request.getExpiryDate());

        if (request.getDepartmentId() != null) {
            Department dept = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found: " + request.getDepartmentId()));
            notice.setDepartment(dept);
        } else {
            notice.setDepartment(null);
        }

        Notice saved = noticeRepository.save(notice);
        auditLogService.log("UPDATE_NOTICE", "NOTICE", "Updated notice: " + saved.getId());
        return mapToResponse(saved);
    }

    @Transactional
    public void deleteNotice(Long id) {
        Notice notice = noticeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notice not found: " + id));
        noticeRepository.delete(notice);
        auditLogService.log("DELETE_NOTICE", "NOTICE", "Deleted notice ID: " + id);
    }

    private NoticeDto.Response mapToResponse(Notice n) {
        return NoticeDto.Response.builder()
                .id(n.getId())
                .title(n.getTitle())
                .content(n.getContent())
                .category(n.getCategory())
                .priority(n.getPriority())
                .targetAudience(n.getTargetAudience())
                .departmentId(n.getDepartment() != null ? n.getDepartment().getId() : null)
                .departmentName(n.getDepartment() != null ? n.getDepartment().getName() : null)
                .publishedById(n.getPublishedBy().getId())
                .publisherEmail(n.getPublishedBy().getEmail())
                .isPublished(n.isPublished())
                .publishDate(n.getPublishDate())
                .expiryDate(n.getExpiryDate())
                .createdAt(n.getCreatedAt())
                .build();
    }
}
