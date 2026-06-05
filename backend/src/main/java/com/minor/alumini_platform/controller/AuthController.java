package com.minor.alumini_platform.controller;

import com.minor.alumini_platform.enums.AccountStatus;
import com.minor.alumini_platform.enums.UserRole;
import com.minor.alumini_platform.model.Alumni;
import com.minor.alumini_platform.model.Organization;
import com.minor.alumini_platform.model.University;
import com.minor.alumini_platform.model.Student;
import com.minor.alumini_platform.repository.AlumniRepository;
import com.minor.alumini_platform.repository.OrganizationRepository;
import com.minor.alumini_platform.repository.UniversityRepository;
import com.minor.alumini_platform.repository.StudentRepository;
import com.minor.alumini_platform.security.JwtUtil;
import com.minor.alumini_platform.enums.Role;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AlumniRepository alumniRepository;
    private final StudentRepository studentRepository;
    private final OrganizationRepository organizationRepository;
    private final UniversityRepository universityRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthController(AlumniRepository alumniRepository,
                          StudentRepository studentRepository,
                          OrganizationRepository organizationRepository,
                          UniversityRepository universityRepository,
                          PasswordEncoder passwordEncoder,
                          JwtUtil jwtUtil) {
        this.alumniRepository = alumniRepository;
        this.studentRepository = studentRepository;
        this.organizationRepository = organizationRepository;
        this.universityRepository = universityRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> request) {
        String identifier = request.get("identifier");
        String password = request.get("password");

        Map<String, Object> response = new HashMap<>();

        // Try Alumni
        Optional<Alumni> alumni = alumniRepository.findByEnrollmentNumber(identifier);
        if (!alumni.isPresent()) alumni = alumniRepository.findByEmail(identifier);
        
        if (alumni.isPresent() && passwordEncoder.matches(password, alumni.get().getPassword())) {
            String token = jwtUtil.generateToken(alumni.get().getEmail(), Role.ROLE_ALUMNI);
            response.put("token", token);
            response.put("user", alumni.get());
            response.put("role", UserRole.ALUMNI);
            return ResponseEntity.ok(response);
        }

        // Try Student
        Optional<Student> student = studentRepository.findByEnrollmentNumber(identifier);
        if (!student.isPresent()) student = studentRepository.findByEmail(identifier);
        
        if (student.isPresent() && passwordEncoder.matches(password, student.get().getPassword())) {
            String token = jwtUtil.generateToken(student.get().getEmail(), Role.ROLE_STUDENT);
            response.put("token", token);
            response.put("user", student.get());
            response.put("role", UserRole.STUDENT);
            return ResponseEntity.ok(response);
        }

        // Try Organization
        Optional<Organization> org = organizationRepository.findByEmail(identifier);
        if (org.isPresent() && passwordEncoder.matches(password, org.get().getPassword())) {
            // Using ROLE_ALUMNI for now as a placeholder or update JwtUtil
            String token = jwtUtil.generateToken(org.get().getEmail(), Role.valueOf("ROLE_ORGANIZATION"));
            response.put("token", token);
            response.put("user", org.get());
            response.put("role", UserRole.ORGANIZATION);
            return ResponseEntity.ok(response);
        }

        // Try University
        Optional<University> uni = universityRepository.findByEmail(identifier);
        if (uni.isPresent() && passwordEncoder.matches(password, uni.get().getPassword())) {
            String token = jwtUtil.generateToken(uni.get().getEmail(), Role.valueOf("ROLE_UNIVERSITY"));
            response.put("token", token);
            response.put("user", uni.get());
            response.put("role", UserRole.UNIVERSITY);
            return ResponseEntity.ok(response);
        }

        Map<String, Object> err = new HashMap<>();
        err.put("success", false);
        err.put("message", "Invalid credentials");
        return ResponseEntity.status(401).body(err);
    }

    @PostMapping("/register/organization")
    public ResponseEntity<?> registerOrg(@RequestBody Organization org) {
        org.setPassword(passwordEncoder.encode(org.getPassword()));
        org.setRole(UserRole.ORGANIZATION);
        org.setStatus(AccountStatus.ACTIVE);
        organizationRepository.save(org);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Organization registered successfully");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/register/university")
    public ResponseEntity<?> registerUni(@RequestBody University uni) {
        uni.setPassword(passwordEncoder.encode(uni.getPassword()));
        uni.setRole(UserRole.UNIVERSITY);
        uni.setStatus(AccountStatus.ACTIVE);
        universityRepository.save(uni);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "University registered successfully");
        return ResponseEntity.ok(response);
    }
}
