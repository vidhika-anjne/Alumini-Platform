package com.minor.alumini_platform.controller;

import com.minor.alumini_platform.dto.AdminLoginRequest;
import com.minor.alumini_platform.dto.AdminLoginResponse;
import com.minor.alumini_platform.dto.AdminProfileDto;
import com.minor.alumini_platform.model.Admin;
import com.minor.alumini_platform.security.JwtUtil;
import com.minor.alumini_platform.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/auth")
public class AdminAuthController {

    private final AdminService adminService;
    private final JwtUtil jwtUtil;

    public AdminAuthController(AdminService adminService, JwtUtil jwtUtil) {
        this.adminService = adminService;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/login")
    public ResponseEntity<AdminLoginResponse> login(@RequestBody AdminLoginRequest request) {
        Admin admin = adminService.authenticate(request.getEmail(), request.getPassword());
        String token = jwtUtil.generateToken(admin.getEmail(), admin.getRole());
        AdminProfileDto profile = adminService.toProfile(admin);
        return ResponseEntity.ok(new AdminLoginResponse(token, profile));
    }
}
