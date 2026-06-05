package com.minor.alumini_platform.service;

import com.minor.alumini_platform.dto.AdminUserDetailDto;
import com.minor.alumini_platform.dto.AdminUserSummaryDto;
import com.minor.alumini_platform.enums.AccountStatus;
import com.minor.alumini_platform.enums.AdminActionType;
import com.minor.alumini_platform.enums.Role;
import com.minor.alumini_platform.exception.BadRequestException;
import com.minor.alumini_platform.exception.NotFoundException;
import com.minor.alumini_platform.model.AdminActionLog;
import com.minor.alumini_platform.model.Alumni;
import com.minor.alumini_platform.model.Student;
import com.minor.alumini_platform.repository.AdminActionLogRepository;
import com.minor.alumini_platform.repository.AlumniRepository;
import com.minor.alumini_platform.repository.StudentRepository;
import com.minor.alumini_platform.util.AlumniSpecifications;
import com.minor.alumini_platform.util.StudentSpecifications;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminUserService {

    private final StudentRepository studentRepository;
    private final AlumniRepository alumniRepository;
    private final AdminActionLogRepository adminActionLogRepository;

    public AdminUserService(StudentRepository studentRepository,
                            AlumniRepository alumniRepository,
                            AdminActionLogRepository adminActionLogRepository) {
        this.studentRepository = studentRepository;
        this.alumniRepository = alumniRepository;
        this.adminActionLogRepository = adminActionLogRepository;
    }

    public Page<AdminUserSummaryDto> getStudents(String search, String email, String department, String name, Pageable pageable) {
        Specification<Student> spec = StudentSpecifications.build(search, email, department, name);
        return studentRepository.findAll(spec, pageable).map(this::toStudentSummary);
    }

    public Page<AdminUserSummaryDto> getAlumni(String search, String email, String department, String name, Pageable pageable) {
        Specification<Alumni> spec = AlumniSpecifications.build(search, email, department, name);
        return alumniRepository.findAll(spec, pageable).map(this::toAlumniSummary);
    }

    public AdminUserDetailDto getStudentDetail(String enrollmentNumber) {
        Student student = studentRepository.findByEnrollmentNumber(enrollmentNumber)
                .orElseThrow(() -> new NotFoundException("Student not found"));
        return toStudentDetail(student);
    }

    public AdminUserDetailDto getAlumniDetail(String enrollmentNumber) {
        Alumni alumni = alumniRepository.findByEnrollmentNumber(enrollmentNumber)
                .orElseThrow(() -> new NotFoundException("Alumni not found"));
        return toAlumniDetail(alumni);
    }

    @Transactional
    public void deactivateStudent(String enrollmentNumber, Long adminId, String reason) {
        Student student = studentRepository.findByEnrollmentNumber(enrollmentNumber)
                .orElseThrow(() -> new NotFoundException("Student not found"));
        if (student.getAccountStatus() == AccountStatus.DELETED) {
            throw new BadRequestException("Account is already deleted");
        }
        student.setAccountStatus(AccountStatus.SUSPENDED);
        studentRepository.save(student);
        logAction(adminId, AdminActionType.DEACTIVATE_USER, enrollmentNumber, "STUDENT", reason);
    }

    @Transactional
    public void reactivateStudent(String enrollmentNumber, Long adminId, String reason) {
        Student student = studentRepository.findByEnrollmentNumber(enrollmentNumber)
                .orElseThrow(() -> new NotFoundException("Student not found"));
        if (student.getAccountStatus() == AccountStatus.DELETED) {
            throw new BadRequestException("Account is deleted and cannot be reactivated");
        }
        student.setAccountStatus(AccountStatus.ACTIVE);
        studentRepository.save(student);
        logAction(adminId, AdminActionType.REACTIVATE_USER, enrollmentNumber, "STUDENT", reason);
    }

    @Transactional
    public void softDeleteStudent(String enrollmentNumber, Long adminId, String reason) {
        Student student = studentRepository.findByEnrollmentNumber(enrollmentNumber)
                .orElseThrow(() -> new NotFoundException("Student not found"));
        student.setAccountStatus(AccountStatus.DELETED);
        studentRepository.save(student);
        logAction(adminId, AdminActionType.DELETE_USER, enrollmentNumber, "STUDENT", reason);
    }

    @Transactional
    public void deactivateAlumni(String enrollmentNumber, Long adminId, String reason) {
        Alumni alumni = alumniRepository.findByEnrollmentNumber(enrollmentNumber)
                .orElseThrow(() -> new NotFoundException("Alumni not found"));
        if (alumni.getAccountStatus() == AccountStatus.DELETED) {
            throw new BadRequestException("Account is already deleted");
        }
        alumni.setAccountStatus(AccountStatus.SUSPENDED);
        alumniRepository.save(alumni);
        logAction(adminId, AdminActionType.DEACTIVATE_USER, enrollmentNumber, "ALUMNI", reason);
    }

    @Transactional
    public void reactivateAlumni(String enrollmentNumber, Long adminId, String reason) {
        Alumni alumni = alumniRepository.findByEnrollmentNumber(enrollmentNumber)
                .orElseThrow(() -> new NotFoundException("Alumni not found"));
        if (alumni.getAccountStatus() == AccountStatus.DELETED) {
            throw new BadRequestException("Account is deleted and cannot be reactivated");
        }
        alumni.setAccountStatus(AccountStatus.ACTIVE);
        alumniRepository.save(alumni);
        logAction(adminId, AdminActionType.REACTIVATE_USER, enrollmentNumber, "ALUMNI", reason);
    }

    @Transactional
    public void softDeleteAlumni(String enrollmentNumber, Long adminId, String reason) {
        Alumni alumni = alumniRepository.findByEnrollmentNumber(enrollmentNumber)
                .orElseThrow(() -> new NotFoundException("Alumni not found"));
        alumni.setAccountStatus(AccountStatus.DELETED);
        alumniRepository.save(alumni);
        logAction(adminId, AdminActionType.DELETE_USER, enrollmentNumber, "ALUMNI", reason);
    }

    private void logAction(Long adminId, AdminActionType actionType, String targetUserId, String targetUserType, String reason) {
        AdminActionLog log = new AdminActionLog();
        log.setAdminId(adminId);
        log.setActionType(actionType);
        log.setTargetUserId(targetUserId);
        log.setTargetUserType(targetUserType);
        log.setMetadata(reason);
        adminActionLogRepository.save(log);
    }

    private AdminUserSummaryDto toStudentSummary(Student student) {
        return new AdminUserSummaryDto(
                student.getEnrollmentNumber(),
                student.getName(),
                student.getEmail(),
                student.getDepartment(),
                Role.ROLE_STUDENT,
                student.getAccountStatus(),
                student.getCreatedAt()
        );
    }

    private AdminUserSummaryDto toAlumniSummary(Alumni alumni) {
        return new AdminUserSummaryDto(
                alumni.getEnrollmentNumber(),
                alumni.getName(),
                alumni.getEmail(),
                alumni.getDepartment(),
                Role.ROLE_ALUMNI,
                alumni.getAccountStatus(),
                alumni.getCreatedAt()
        );
    }

    private AdminUserDetailDto toStudentDetail(Student student) {
        return new AdminUserDetailDto(
                student.getEnrollmentNumber(),
                student.getName(),
                student.getEmail(),
                student.getDepartment(),
                student.getAvatarUrl(),
                student.getBio(),
                Role.ROLE_STUDENT,
                student.getAccountStatus(),
                student.getCreatedAt(),
                student.getUpdatedAt()
        );
    }

    private AdminUserDetailDto toAlumniDetail(Alumni alumni) {
        return new AdminUserDetailDto(
                alumni.getEnrollmentNumber(),
                alumni.getName(),
                alumni.getEmail(),
                alumni.getDepartment(),
                alumni.getAvatarUrl(),
                alumni.getBio(),
                Role.ROLE_ALUMNI,
                alumni.getAccountStatus(),
                alumni.getCreatedAt(),
                alumni.getUpdatedAt()
        );
    }
}
