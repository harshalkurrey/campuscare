package com.campuscare.modules.auth.dto;

import com.campuscare.modules.user.domain.Role;

public class UserProfileDto {

    private Long id;
    private String uuid;
    private String email;
    private Role role;
    private String firstName;
    private String lastName;
    private String identifier; // Roll number or employee code
    private boolean twoFactorEnabled;

    public UserProfileDto() {}

    public UserProfileDto(Long id, String uuid, String email, Role role, String firstName, String lastName, String identifier, boolean twoFactorEnabled) {
        this.id = id;
        this.uuid = uuid;
        this.email = email;
        this.role = role;
        this.firstName = firstName;
        this.lastName = lastName;
        this.identifier = identifier;
        this.twoFactorEnabled = twoFactorEnabled;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUuid() { return uuid; }
    public void setUuid(String uuid) { this.uuid = uuid; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }

    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }

    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }

    public String getIdentifier() { return identifier; }
    public void setIdentifier(String identifier) { this.identifier = identifier; }

    public boolean isTwoFactorEnabled() { return twoFactorEnabled; }
    public void setTwoFactorEnabled(boolean twoFactorEnabled) { this.twoFactorEnabled = twoFactorEnabled; }
}
