package com.minor.alumini_platform.security;

import com.minor.alumini_platform.enums.AccountStatus;
import com.minor.alumini_platform.model.Admin;
import com.minor.alumini_platform.model.Alumni;
import com.minor.alumini_platform.model.Student;
import com.minor.alumini_platform.model.Organization;
import com.minor.alumini_platform.model.University;
import com.minor.alumini_platform.repository.AdminRepository;
import com.minor.alumini_platform.repository.AlumniRepository;
import com.minor.alumini_platform.repository.StudentRepository;
import com.minor.alumini_platform.repository.OrganizationRepository;
import com.minor.alumini_platform.repository.UniversityRepository;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.Optional;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final AlumniRepository alumniRepository;
    private final StudentRepository studentRepository;
    private final AdminRepository adminRepository;
    private final OrganizationRepository organizationRepository;
    private final UniversityRepository universityRepository;

    public CustomUserDetailsService(AlumniRepository alumniRepository,
                                    StudentRepository studentRepository,
                                    AdminRepository adminRepository,
                                    OrganizationRepository organizationRepository,
                                    UniversityRepository universityRepository) {
        this.alumniRepository = alumniRepository;
        this.studentRepository = studentRepository;
        this.adminRepository = adminRepository;
        this.organizationRepository = organizationRepository;
        this.universityRepository = universityRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String identifier) throws UsernameNotFoundException {
        // Try admin by email
        Optional<Admin> admin = adminRepository.findByEmail(identifier);
        if (admin.isPresent()) {
            return User.builder()
                .username(admin.get().getEmail())
                .password(admin.get().getPassword())
                .authorities(Collections.singletonList(new SimpleGrantedAuthority(admin.get().getRole().name())))
                    .disabled(admin.get().getAccountStatus() != AccountStatus.ACTIVE)
                .build();
        }

        // Try to find in alumni
        Optional<Alumni> alumni = alumniRepository.findByEnrollmentNumber(identifier);
        if (!alumni.isPresent()) {
            alumni = alumniRepository.findByEmail(identifier);
        }
        if (alumni.isPresent()) {
            return User.builder()
                .username(alumni.get().getEmail())
                .password(alumni.get().getPassword())
                .authorities(Collections.singletonList(new SimpleGrantedAuthority("ROLE_ALUMNI")))
                    .disabled(alumni.get().getAccountStatus() != AccountStatus.ACTIVE)
                .build();
        }

        // Try to find in organization
        Optional<Organization> org = organizationRepository.findByEmail(identifier);
        if (org.isPresent()) {
            return User.builder()
                .username(org.get().getEmail())
                .password(org.get().getPassword())
                .authorities(Collections.singletonList(new SimpleGrantedAuthority("ROLE_ORGANIZATION")))
                .disabled(org.get().getStatus() != AccountStatus.ACTIVE)
                .build();
        }

        // Try to find in university
        Optional<University> uni = universityRepository.findByEmail(identifier);
        if (uni.isPresent()) {
            return User.builder()
                .username(uni.get().getEmail())
                .password(uni.get().getPassword())
                .authorities(Collections.singletonList(new SimpleGrantedAuthority("ROLE_UNIVERSITY")))
                .disabled(uni.get().getStatus() != AccountStatus.ACTIVE)
                .build();
        }

        // Try to find in student
        Optional<Student> student = studentRepository.findByEnrollmentNumber(identifier);
        if (!student.isPresent()) {
            student = studentRepository.findByEmail(identifier);
        }
        if (student.isPresent()) {
            return User.builder()
                .username(student.get().getEmail())
                .password(student.get().getPassword())
                .authorities(Collections.singletonList(new SimpleGrantedAuthority("ROLE_STUDENT")))
                    .disabled(student.get().getAccountStatus() != AccountStatus.ACTIVE)
                .build();
        }

        throw new UsernameNotFoundException("User not found with identifier: " + identifier);
    }
}
