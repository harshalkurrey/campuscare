package com.campuscare.modules.user.domain;

public enum Role {
    STUDENT,
    FACULTY,
    ADMIN;

    public String getAuthority() {
        return "ROLE_" + this.name();
    }
}
