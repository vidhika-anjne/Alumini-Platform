package com.minor.alumini_platform.dto;

import com.minor.alumini_platform.enums.AccountStatus;
import com.minor.alumini_platform.enums.Role;

import java.time.LocalDateTime;

public class AdminUserSummaryDto {
    private String userId;
    private String name;
    private String email;
    private String department;
    private Role role;
    private AccountStatus accountStatus;
    private LocalDateTime createdAt;

    public AdminUserSummaryDto(String userId, String name, String email, String department, Role role,
                               AccountStatus accountStatus, LocalDateTime createdAt) {
        this.userId = userId;
        this.name = name;
        this.email = email;
        this.department = department;
        this.role = role;
        this.accountStatus = accountStatus;
        this.createdAt = createdAt;
    }

    public String getUserId() {
        return userId;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getDepartment() {
        return department;
    }

    public Role getRole() {
        return role;
    }

    public AccountStatus getAccountStatus() {
        return accountStatus;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
