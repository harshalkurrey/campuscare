package com.campuscare.security.user;

import com.campuscare.modules.user.domain.AccountStatus;
import com.campuscare.modules.user.domain.User;
import com.campuscare.security.rbac.Permission;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.Instant;
import java.util.Collection;
import java.util.HashSet;
import java.util.Set;

public class CustomUserDetails implements UserDetails {

    private final User user;
    private final Set<GrantedAuthority> authorities;

    public CustomUserDetails(User user) {
        this.user = user;
        this.authorities = new HashSet<>();
        
        // Add Primary Role Authority e.g. "ROLE_STUDENT"
        this.authorities.add(new SimpleGrantedAuthority(user.getRole().getAuthority()));

        // Add Granular Permissions e.g. "STUDENT_CREATE_COMPLAINT"
        Set<Permission> permissions = Permission.getPermissionsForRole(user.getRole());
        for (Permission permission : permissions) {
            this.authorities.add(new SimpleGrantedAuthority(permission.name()));
        }
    }

    public User getUser() {
        return user;
    }

    public Long getId() {
        return user.getId();
    }

    public String getUuid() {
        return user.getUuid();
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return authorities;
    }

    @Override
    public String getPassword() {
        return user.getPasswordHash();
    }

    @Override
    public String getUsername() {
        return user.getEmail();
    }

    @Override
    public boolean isAccountNonExpired() {
        return user.getAccountStatus() != AccountStatus.SUSPENDED;
    }

    @Override
    public boolean isAccountNonLocked() {
        if (user.getAccountStatus() == AccountStatus.LOCKED) {
            return false;
        }
        if (user.getLockoutUntil() != null && Instant.now().isBefore(user.getLockoutUntil())) {
            return false;
        }
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return user.getAccountStatus() == AccountStatus.ACTIVE;
    }
}
