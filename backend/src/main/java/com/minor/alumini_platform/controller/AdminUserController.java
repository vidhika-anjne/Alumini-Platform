package com.minor.alumini_platform.controller;

import com.minor.alumini_platform.dto.AdminUserDetailDto;
import com.minor.alumini_platform.dto.AdminUserStatusRequest;
import com.minor.alumini_platform.dto.AdminUserSummaryDto;
import com.minor.alumini_platform.enums.Role;
import com.minor.alumini_platform.exception.BadRequestException;
import com.minor.alumini_platform.exception.NotFoundException;
import com.minor.alumini_platform.model.Admin;
import com.minor.alumini_platform.repository.AdminRepository;
import com.minor.alumini_platform.service.AdminUserService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminUserController {

    private final AdminUserService adminUserService;
    private final AdminRepository adminRepository;

    public AdminUserController(AdminUserService adminUserService, AdminRepository adminRepository) {
        this.adminUserService = adminUserService;
        this.adminRepository = adminRepository;
    }

    @GetMapping("/users")
    public ResponseEntity<Page<AdminUserSummaryDto>> getUsers(
            @RequestParam(name = "role") String role,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String name,
            Pageable pageable) {
        Role resolved = parseRole(role);
        if (resolved == Role.ROLE_STUDENT) {
            return ResponseEntity.ok(adminUserService.getStudents(search, email, department, name, pageable));
        }
        if (resolved == Role.ROLE_ALUMNI) {
            return ResponseEntity.ok(adminUserService.getAlumni(search, email, department, name, pageable));
        }
        throw new BadRequestException("Role must be ROLE_STUDENT or ROLE_ALUMNI");
    }

    @GetMapping("/students")
    public ResponseEntity<Page<AdminUserSummaryDto>> getStudents(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String name,
            Pageable pageable) {
        return ResponseEntity.ok(adminUserService.getStudents(search, email, department, name, pageable));
    }

    @GetMapping("/alumni")
    public ResponseEntity<Page<AdminUserSummaryDto>> getAlumni(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String name,
            Pageable pageable) {
        return ResponseEntity.ok(adminUserService.getAlumni(search, email, department, name, pageable));
    }

    @GetMapping("/users/{userId}")
    public ResponseEntity<AdminUserDetailDto> getUser(
            @PathVariable String userId,
            @RequestParam(name = "role") String role) {
        Role resolved = parseRole(role);
        if (resolved == Role.ROLE_STUDENT) {
            return ResponseEntity.ok(adminUserService.getStudentDetail(userId));
        }
        if (resolved == Role.ROLE_ALUMNI) {
            return ResponseEntity.ok(adminUserService.getAlumniDetail(userId));
        }
        throw new BadRequestException("Role must be ROLE_STUDENT or ROLE_ALUMNI");
    }

    @PostMapping("/users/{userId}/deactivate")
    public ResponseEntity<Void> deactivate(
            @PathVariable String userId,
            @RequestParam(name = "role") String role,
            @RequestBody(required = false) AdminUserStatusRequest request,
            Principal principal) {
        Long adminId = getAdminId(principal);
        if (Role.ROLE_STUDENT.name().equals(role)) {
            adminUserService.deactivateStudent(userId, adminId, request != null ? request.getReason() : null);
            return ResponseEntity.noContent().build();
        }
        if (Role.ROLE_ALUMNI.name().equals(role)) {
            adminUserService.deactivateAlumni(userId, adminId, request != null ? request.getReason() : null);
            return ResponseEntity.noContent().build();
        }
        throw new BadRequestException("Role must be ROLE_STUDENT or ROLE_ALUMNI");
    }

    @PostMapping("/users/{userId}/reactivate")
    public ResponseEntity<Void> reactivate(
            @PathVariable String userId,
            @RequestParam(name = "role") String role,
            @RequestBody(required = false) AdminUserStatusRequest request,
            Principal principal) {
        Long adminId = getAdminId(principal);
        if (Role.ROLE_STUDENT.name().equals(role)) {
            adminUserService.reactivateStudent(userId, adminId, request != null ? request.getReason() : null);
            return ResponseEntity.noContent().build();
        }
        if (Role.ROLE_ALUMNI.name().equals(role)) {
            adminUserService.reactivateAlumni(userId, adminId, request != null ? request.getReason() : null);
            return ResponseEntity.noContent().build();
        }
        throw new BadRequestException("Role must be ROLE_STUDENT or ROLE_ALUMNI");
    }

    @PostMapping("/users/{userId}/soft-delete")
    public ResponseEntity<Void> softDelete(
            @PathVariable String userId,
            @RequestParam(name = "role") String role,
            @RequestBody(required = false) AdminUserStatusRequest request,
            Principal principal) {
        Long adminId = getAdminId(principal);
        if (Role.ROLE_STUDENT.name().equals(role)) {
            adminUserService.softDeleteStudent(userId, adminId, request != null ? request.getReason() : null);
            return ResponseEntity.noContent().build();
        }
        if (Role.ROLE_ALUMNI.name().equals(role)) {
            adminUserService.softDeleteAlumni(userId, adminId, request != null ? request.getReason() : null);
            return ResponseEntity.noContent().build();
        }
        throw new BadRequestException("Role must be ROLE_STUDENT or ROLE_ALUMNI");
    }

    private Long getAdminId(Principal principal) {
        if (principal == null) {
            throw new NotFoundException("Admin principal not found");
        }
        Admin admin = adminRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new NotFoundException("Admin not found"));
        return admin.getId();
    }

    private Role parseRole(String role) {
        try {
            return Role.valueOf(role);
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("Role must be ROLE_STUDENT or ROLE_ALUMNI");
        }
    }
}
