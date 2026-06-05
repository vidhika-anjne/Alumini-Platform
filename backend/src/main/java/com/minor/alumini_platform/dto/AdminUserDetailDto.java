package com.minor.alumini_platform.dto;

import com.minor.alumini_platform.enums.AccountStatus;
import com.minor.alumini_platform.enums.Role;

import java.time.LocalDateTime;

public class AdminUserDetailDto {
    private String userId;
    private String name;
    private String email;
    private String department;
    private String avatarUrl;
    private String bio;
    private Role role;
    private AccountStatus accountStatus;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public AdminUserDetailDto(String userId, String name, String email, String department, String avatarUrl, String bio,
                              Role role, AccountStatus accountStatus, LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.userId = userId;
        this.name = name;
        this.email = email;
        this.department = department;
        this.avatarUrl = avatarUrl;
        this.bio = bio;
        this.role = role;
        this.accountStatus = accountStatus;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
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

    public String getAvatarUrl() {
        return avatarUrl;
    }

    public String getBio() {
        return bio;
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

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
