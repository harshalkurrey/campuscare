package com.campuscare.modules.notice;

import com.campuscare.common.dto.PageResponse;
import com.campuscare.modules.academic.domain.Department;
import com.campuscare.modules.academic.repository.DepartmentRepository;
import com.campuscare.modules.audit.service.AuditLogService;
import com.campuscare.modules.notice.domain.Notice;
import com.campuscare.modules.notice.domain.NoticeCategory;
import com.campuscare.modules.notice.domain.NoticePriority;
import com.campuscare.modules.notice.domain.TargetAudience;
import com.campuscare.modules.notice.dto.NoticeDto;
import com.campuscare.modules.notice.repository.NoticeRepository;
import com.campuscare.modules.notice.service.NoticeService;
import com.campuscare.modules.user.domain.Role;
import com.campuscare.modules.user.domain.User;
import com.campuscare.modules.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class NoticeServiceTest {

    @Mock
    private NoticeRepository noticeRepository;

    @Mock
    private DepartmentRepository departmentRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private AuditLogService auditLogService;

    @InjectMocks
    private NoticeService noticeService;

    private User admin;
    private Department department;
    private Notice notice;

    @BeforeEach
    void setUp() {
        admin = User.builder().id(1L).role(Role.ADMIN).email("admin@campus.edu").build();
        department = Department.builder().id(10L).code("ECE").name("Electronics").build();
        notice = Notice.builder()
                .id(100L)
                .title("Campus Closed Tomorrow")
                .content("Due to local election")
                .category(NoticeCategory.GENERAL)
                .priority(NoticePriority.HIGH)
                .targetAudience(TargetAudience.ALL)
                .publishedBy(admin)
                .isPublished(true)
                .build();
    }

    @Test
    @DisplayName("Should retrieve filtered notice feed for student")
    void getNoticeFeed_StudentRole_FiltersAudience() {
        Pageable pageable = PageRequest.of(0, 10);
        Page<Notice> page = new PageImpl<>(List.of(notice), pageable, 1);

        when(noticeRepository.findFeed(
                eq(List.of(TargetAudience.ALL, TargetAudience.STUDENT)),
                isNull(),
                isNull(),
                isNull(),
                isNull(),
                eq(pageable)
        )).thenReturn(page);

        PageResponse<NoticeDto.Response> res = noticeService.getNoticeFeed(
                Role.STUDENT, null, null, null, null, pageable
        );

        assertThat(res.getContent()).hasSize(1);
        assertThat(res.getContent().get(0).getTitle()).isEqualTo("Campus Closed Tomorrow");
    }

    @Test
    @DisplayName("Should successfully create a notice and log audit event")
    void createNotice_Success() {
        NoticeDto.Request req = new NoticeDto.Request();
        req.setTitle("Midterm Schedule");
        req.setContent("Midterm exams begin next Monday.");
        req.setCategory(NoticeCategory.EXAM);
        req.setPriority(NoticePriority.HIGH);
        req.setTargetAudience(TargetAudience.STUDENT);

        when(userRepository.findById(1L)).thenReturn(Optional.of(admin));
        when(noticeRepository.save(any(Notice.class))).thenAnswer(inv -> {
            Notice n = inv.getArgument(0);
            n.setId(101L);
            return n;
        });

        NoticeDto.Response res = noticeService.createNotice(1L, req);

        assertThat(res).isNotNull();
        assertThat(res.getTitle()).isEqualTo("Midterm Schedule");
        verify(noticeRepository).save(any(Notice.class));
        verify(auditLogService).log(eq("CREATE_NOTICE"), eq("NOTICE"), anyString());
    }

    @Test
    @DisplayName("Should delete notice and log audit event")
    void deleteNotice_Success() {
        when(noticeRepository.findById(100L)).thenReturn(Optional.of(notice));

        noticeService.deleteNotice(100L);

        verify(noticeRepository).delete(notice);
        verify(auditLogService).log(eq("DELETE_NOTICE"), eq("NOTICE"), anyString());
    }
}
