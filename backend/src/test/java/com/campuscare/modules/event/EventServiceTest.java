package com.campuscare.modules.event;

import com.campuscare.common.exception.InvalidRequestException;
import com.campuscare.modules.audit.service.AuditLogService;
import com.campuscare.modules.event.domain.Event;
import com.campuscare.modules.event.domain.EventCategory;
import com.campuscare.modules.event.domain.EventRegistration;
import com.campuscare.modules.event.domain.EventStatus;
import com.campuscare.modules.event.domain.RegistrationStatus;
import com.campuscare.modules.event.dto.EventDto;
import com.campuscare.modules.event.repository.EventRegistrationRepository;
import com.campuscare.modules.event.repository.EventRepository;
import com.campuscare.modules.event.service.EventService;
import com.campuscare.modules.user.domain.Role;
import com.campuscare.modules.user.domain.User;
import com.campuscare.modules.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EventServiceTest {

    @Mock
    private EventRepository eventRepository;
    @Mock
    private EventRegistrationRepository registrationRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private AuditLogService auditLogService;

    @InjectMocks
    private EventService eventService;

    private User admin;
    private User student;
    private Event event;

    @BeforeEach
    void setUp() {
        admin = User.builder().id(1L).email("admin@campus.edu").role(Role.ADMIN).build();
        student = User.builder().id(20L).email("student@campus.edu").role(Role.STUDENT).build();

        event = Event.builder()
                .id(100L)
                .title("Tech Fest 2026")
                .description("Annual Technical Symposium")
                .venue("Main Auditorium")
                .startTime(LocalDateTime.now().plusDays(2))
                .endTime(LocalDateTime.now().plusDays(3))
                .category(EventCategory.TECHNICAL)
                .organizer("CSE Dept")
                .registrationRequired(true)
                .capacity(50)
                .status(EventStatus.UPCOMING)
                .createdBy(admin)
                .build();
    }

    @Test
    void testRegisterForEvent_Success() {
        when(eventRepository.findById(100L)).thenReturn(Optional.of(event));
        when(userRepository.findById(20L)).thenReturn(Optional.of(student));
        when(registrationRepository.existsByEventIdAndStudentIdAndStatus(100L, 20L, RegistrationStatus.REGISTERED))
                .thenReturn(false);
        when(registrationRepository.countByEventIdAndStatus(100L, RegistrationStatus.REGISTERED)).thenReturn(10L);
        when(registrationRepository.findByEventIdAndStudentId(100L, 20L)).thenReturn(Optional.empty());
        when(registrationRepository.save(any(EventRegistration.class))).thenAnswer(i -> {
            EventRegistration r = i.getArgument(0);
            r.setId(1L);
            return r;
        });

        EventDto.RegistrationResponse res = eventService.registerForEvent(20L, 100L);
        assertNotNull(res);
        assertEquals(RegistrationStatus.REGISTERED, res.getStatus());
        verify(registrationRepository).save(any(EventRegistration.class));
    }

    @Test
    void testRegisterForEvent_DuplicateRegistration_ThrowsException() {
        when(eventRepository.findById(100L)).thenReturn(Optional.of(event));
        when(userRepository.findById(20L)).thenReturn(Optional.of(student));
        when(registrationRepository.existsByEventIdAndStudentIdAndStatus(100L, 20L, RegistrationStatus.REGISTERED))
                .thenReturn(true);

        assertThrows(InvalidRequestException.class, () -> eventService.registerForEvent(20L, 100L));
    }

    @Test
    void testRegisterForEvent_CapacityExceeded_ThrowsException() {
        when(eventRepository.findById(100L)).thenReturn(Optional.of(event));
        when(userRepository.findById(20L)).thenReturn(Optional.of(student));
        when(registrationRepository.existsByEventIdAndStudentIdAndStatus(100L, 20L, RegistrationStatus.REGISTERED))
                .thenReturn(false);
        when(registrationRepository.countByEventIdAndStatus(100L, RegistrationStatus.REGISTERED)).thenReturn(50L);

        assertThrows(InvalidRequestException.class, () -> eventService.registerForEvent(20L, 100L));
    }
}
