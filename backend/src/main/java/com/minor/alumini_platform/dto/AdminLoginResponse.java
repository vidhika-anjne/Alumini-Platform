package com.minor.alumini_platform.dto;

public class AdminLoginResponse {
    private String token;
    private AdminProfileDto admin;

    public AdminLoginResponse(String token, AdminProfileDto admin) {
        this.token = token;
        this.admin = admin;
    }

    public String getToken() {
        return token;
    }

    public AdminProfileDto getAdmin() {
        return admin;
    }
}
