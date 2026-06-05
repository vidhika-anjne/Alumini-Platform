package com.minor.alumini_platform.service;

import com.minor.alumini_platform.dto.AdminProfileDto;
import com.minor.alumini_platform.enums.AccountStatus;
import com.minor.alumini_platform.exception.InactiveAccountException;
import com.minor.alumini_platform.exception.NotFoundException;
import com.minor.alumini_platform.model.Admin;
import com.minor.alumini_platform.repository.AdminRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AdminService {

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminService(AdminRepository adminRepository, PasswordEncoder passwordEncoder) {
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public Admin authenticate(String email, String password) {
        Admin admin = adminRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("Admin not found"));

        if (admin.getAccountStatus() != AccountStatus.ACTIVE) {
            throw new InactiveAccountException("Admin account is inactive");
        }

        if (!passwordEncoder.matches(password, admin.getPassword())) {
            throw new NotFoundException("Invalid credentials");
        }

        return admin;
    }

    public AdminProfileDto toProfile(Admin admin) {
        return new AdminProfileDto(
                admin.getId(),
                admin.getName(),
                admin.getEmail(),
                admin.getRole(),
                admin.getAccountStatus(),
                admin.getCreatedAt()
        );
    }
}
