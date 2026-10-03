package com.campuscare.modules.event.service;

import com.campuscare.common.dto.PageResponse;
import com.campuscare.common.exception.InvalidRequestException;
import com.campuscare.common.exception.ResourceNotFoundException;
import com.campuscare.modules.audit.service.AuditLogService;
import com.campuscare.modules.event.domain.Event;
import com.campuscare.modules.event.domain.EventCategory;
import com.campuscare.modules.event.domain.EventRegistration;
import com.campuscare.modules.event.domain.EventStatus;
import com.campuscare.modules.event.domain.RegistrationStatus;
import com.campuscare.modules.event.dto.EventDto;
import com.campuscare.modules.event.repository.EventRegistrationRepository;
import com.campuscare.modules.event.repository.EventRepository;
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
public class EventService {

    private final EventRepository eventRepository;
    private final EventRegistrationRepository registrationRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public PageResponse<EventDto.Response> getEvents(
            EventCategory category,
            EventStatus status,
            String search,
            Pageable pageable
    ) {
        Page<Event> page = eventRepository.findEventsFiltered(
                category,
                status,
                (search != null && !search.isBlank()) ? search.trim() : null,
                pageable
        );
        return PageResponse.from(page, page.getContent().stream().map(this::mapToResponse).toList());
    }

    @Transactional(readOnly = true)
    public EventDto.Response getEventById(Long id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found: " + id));
        return mapToResponse(event);
    }

    @Transactional
    public EventDto.Response createEvent(Long creatorUserId, EventDto.Request request) {
        if (request.getStartTime().isAfter(request.getEndTime())) {
            throw new InvalidRequestException("Event start time must be before end time.");
        }

        User creator = userRepository.findById(creatorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Creator user not found: " + creatorUserId));

        Event event = Event.builder()
                .title(request.getTitle().trim())
                .description(request.getDescription().trim())
                .venue(request.getVenue().trim())
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .category(request.getCategory())
                .organizer(request.getOrganizer().trim())
                .registrationRequired(request.getRegistrationRequired() != null ? request.getRegistrationRequired() : false)
                .capacity(request.getCapacity() != null ? request.getCapacity() : 0)
                .status(request.getStatus() != null ? request.getStatus() : EventStatus.UPCOMING)
                .createdBy(creator)
                .build();

        Event saved = eventRepository.save(event);
        auditLogService.log("CREATE_EVENT", "EVENT", "Created event: " + saved.getTitle());
        return mapToResponse(saved);
    }

    @Transactional
    public EventDto.Response updateEvent(Long id, EventDto.Request request) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found: " + id));

        if (request.getStartTime().isAfter(request.getEndTime())) {
            throw new InvalidRequestException("Event start time must be before end time.");
        }

        event.setTitle(request.getTitle().trim());
        event.setDescription(request.getDescription().trim());
        event.setVenue(request.getVenue().trim());
        event.setStartTime(request.getStartTime());
        event.setEndTime(request.getEndTime());
        event.setCategory(request.getCategory());
        event.setOrganizer(request.getOrganizer().trim());
        if (request.getRegistrationRequired() != null) event.setRegistrationRequired(request.getRegistrationRequired());
        if (request.getCapacity() != null) event.setCapacity(request.getCapacity());
        if (request.getStatus() != null) event.setStatus(request.getStatus());

        Event saved = eventRepository.save(event);
        auditLogService.log("UPDATE_EVENT", "EVENT", "Updated event ID: " + saved.getId());
        return mapToResponse(saved);
    }

    @Transactional
    public EventDto.RegistrationResponse registerForEvent(Long studentUserId, Long eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found: " + eventId));

        if (!event.isRegistrationRequired()) {
            throw new InvalidRequestException("Registration is not required for this open event.");
        }

        if (event.getStatus() == EventStatus.COMPLETED || event.getStatus() == EventStatus.CANCELLED) {
            throw new InvalidRequestException("Cannot register for an event that is " + event.getStatus());
        }

        if (event.getEndTime().isBefore(LocalDateTime.now())) {
            throw new InvalidRequestException("Cannot register for a past event.");
        }

        User student = userRepository.findById(studentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Student user not found: " + studentUserId));

        if (student.getRole() != Role.STUDENT) {
            throw new InvalidRequestException("Only students can register for campus events.");
        }

        if (registrationRepository.existsByEventIdAndStudentIdAndStatus(eventId, studentUserId, RegistrationStatus.REGISTERED)) {
            throw new InvalidRequestException("You are already registered for this event.");
        }

        // Capacity check
        if (event.getCapacity() > 0) {
            long currentCount = registrationRepository.countByEventIdAndStatus(eventId, RegistrationStatus.REGISTERED);
            if (currentCount >= event.getCapacity()) {
                throw new InvalidRequestException("Event has reached its maximum registration capacity (" + event.getCapacity() + ").");
            }
        }

        EventRegistration registration = registrationRepository.findByEventIdAndStudentId(eventId, studentUserId)
                .orElse(EventRegistration.builder().event(event).student(student).build());

        registration.setStatus(RegistrationStatus.REGISTERED);
        EventRegistration saved = registrationRepository.save(registration);

        auditLogService.log("EVENT_REGISTRATION", "EVENT", "Student " + studentUserId + " registered for event " + eventId);
        return mapToRegistrationResponse(saved);
    }

    @Transactional
    public void cancelRegistration(Long studentUserId, Long eventId) {
        EventRegistration reg = registrationRepository.findByEventIdAndStudentId(eventId, studentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Registration not found for event: " + eventId));

        reg.setStatus(RegistrationStatus.CANCELLED);
        registrationRepository.save(reg);
        auditLogService.log("CANCEL_EVENT_REGISTRATION", "EVENT", "Student " + studentUserId + " cancelled registration for event " + eventId);
    }

    @Transactional(readOnly = true)
    public PageResponse<EventDto.RegistrationResponse> getStudentRegistrations(Long studentUserId, Pageable pageable) {
        Page<EventRegistration> page = registrationRepository.findByStudentId(studentUserId, pageable);
        return PageResponse.from(page, page.getContent().stream().map(this::mapToRegistrationResponse).toList());
    }

    private EventDto.Response mapToResponse(Event e) {
        long regCount = registrationRepository.countByEventIdAndStatus(e.getId(), RegistrationStatus.REGISTERED);
        return EventDto.Response.builder()
                .id(e.getId())
                .title(e.getTitle())
                .description(e.getDescription())
                .venue(e.getVenue())
                .startTime(e.getStartTime())
                .endTime(e.getEndTime())
                .category(e.getCategory())
                .organizer(e.getOrganizer())
                .registrationRequired(e.isRegistrationRequired())
                .capacity(e.getCapacity())
                .registeredCount(regCount)
                .status(e.getStatus())
                .createdById(e.getCreatedBy().getId())
                .createdAt(e.getCreatedAt())
                .build();
    }

    private EventDto.RegistrationResponse mapToRegistrationResponse(EventRegistration r) {
        return EventDto.RegistrationResponse.builder()
                .id(r.getId())
                .eventId(r.getEvent().getId())
                .eventTitle(r.getEvent().getTitle())
                .studentId(r.getStudent().getId())
                .status(r.getStatus())
                .registeredAt(r.getRegisteredAt())
                .build();
    }
}
