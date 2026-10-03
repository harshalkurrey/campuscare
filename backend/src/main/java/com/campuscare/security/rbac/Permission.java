package com.campuscare.security.rbac;

import com.campuscare.modules.user.domain.Role;
import java.util.Collections;
import java.util.EnumSet;
import java.util.Set;

public enum Permission {
    // Student Permissions
    STUDENT_VIEW_ATTENDANCE,
    STUDENT_REQUEST_ATTENDANCE_CORRECTION,
    STUDENT_CREATE_COMPLAINT,
    STUDENT_VIEW_OWN_COMPLAINT,
    STUDENT_REPLY_COMPLAINT,
    STUDENT_RATE_COMPLAINT,
    STUDENT_VIEW_MARKS,
    STUDENT_VIEW_NOTICES,

    // Faculty Permissions
    FACULTY_MARK_ATTENDANCE,
    FACULTY_REVIEW_ATTENDANCE_CORRECTION,
    FACULTY_MANAGE_ASSIGNMENTS,
    FACULTY_ENTER_MARKS,
    FACULTY_VIEW_ASSIGNED_COMPLAINTS,
    FACULTY_REPLY_COMPLAINTS,

    // Admin Permissions
    ADMIN_MANAGE_USERS,
    ADMIN_MANAGE_ROLES,
    ADMIN_TRIAGE_COMPLAINTS,
    ADMIN_REDACTED_COMPLAINTS_VIEW,
    ADMIN_REVEAL_ANONYMOUS_IDENTITY,
    ADMIN_OVERRIDE_ATTENDANCE,
    ADMIN_VIEW_AUDIT_LOGS,
    ADMIN_MANAGE_ACADEMICS;

    public static Set<Permission> getPermissionsForRole(Role role) {
        return switch (role) {
            case STUDENT -> EnumSet.of(
                    STUDENT_VIEW_ATTENDANCE,
                    STUDENT_REQUEST_ATTENDANCE_CORRECTION,
                    STUDENT_CREATE_COMPLAINT,
                    STUDENT_VIEW_OWN_COMPLAINT,
                    STUDENT_REPLY_COMPLAINT,
                    STUDENT_RATE_COMPLAINT,
                    STUDENT_VIEW_MARKS,
                    STUDENT_VIEW_NOTICES
            );
            case FACULTY -> EnumSet.of(
                    FACULTY_MARK_ATTENDANCE,
                    FACULTY_REVIEW_ATTENDANCE_CORRECTION,
                    FACULTY_MANAGE_ASSIGNMENTS,
                    FACULTY_ENTER_MARKS,
                    FACULTY_VIEW_ASSIGNED_COMPLAINTS,
                    FACULTY_REPLY_COMPLAINTS,
                    STUDENT_VIEW_NOTICES
            );
            case ADMIN -> EnumSet.allOf(Permission.class);
            default -> Collections.emptySet();
        };
    }
}
