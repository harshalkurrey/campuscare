package com.campuscare.modules.academic;

import com.campuscare.common.dto.PageResponse;
import com.campuscare.common.exception.InvalidRequestException;
import com.campuscare.modules.academic.domain.Department;
import com.campuscare.modules.academic.dto.DepartmentDto;
import com.campuscare.modules.academic.repository.DepartmentRepository;
import com.campuscare.modules.academic.service.DepartmentService;
import com.campuscare.modules.audit.service.AuditLogService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DepartmentServiceTest {

    @Mock
    private DepartmentRepository departmentRepository;

    @Mock
    private AuditLogService auditLogService;

    @InjectMocks
    private DepartmentService departmentService;

    private Department dept;

    @BeforeEach
    void setUp() {
        dept = Department.builder()
                .id(1L)
                .code("CSE")
                .name("Computer Science & Engineering")
                .description("CSE Department")
                .isActive(true)
                .build();
    }

    @Test
    void testCreateDepartment_Success() {
        DepartmentDto.Request req = DepartmentDto.Request.builder()
                .code("CSE")
                .name("Computer Science & Engineering")
                .description("CSE Department")
                .build();

        when(departmentRepository.existsByCodeIgnoreCase("CSE")).thenReturn(false);
        when(departmentRepository.save(any(Department.class))).thenReturn(dept);

        DepartmentDto.Response res = departmentService.createDepartment(req);
        assertNotNull(res);
        assertEquals("CSE", res.getCode());
        verify(auditLogService).log(eq("CREATE_DEPARTMENT"), eq("DEPARTMENT"), anyString());
    }

    @Test
    void testCreateDepartment_DuplicateCode_ThrowsException() {
        DepartmentDto.Request req = DepartmentDto.Request.builder()
                .code("CSE")
                .name("Computer Science")
                .build();

        when(departmentRepository.existsByCodeIgnoreCase("CSE")).thenReturn(true);

        assertThrows(InvalidRequestException.class, () -> departmentService.createDepartment(req));
        verify(departmentRepository, never()).save(any());
    }

    @Test
    void testGetAllDepartments_Pagination() {
        Page<Department> page = new PageImpl<>(List.of(dept), PageRequest.of(0, 10), 1);
        when(departmentRepository.findAll(any(PageRequest.class))).thenReturn(page);

        PageResponse<DepartmentDto.Response> res = departmentService.getAllDepartments(null, PageRequest.of(0, 10));
        assertNotNull(res);
        assertEquals(1, res.getTotalElements());
        assertEquals("CSE", res.getContent().get(0).getCode());
    }
}
