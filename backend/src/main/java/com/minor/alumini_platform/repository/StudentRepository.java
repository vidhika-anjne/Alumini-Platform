package com.minor.alumini_platform.repository;

import com.minor.alumini_platform.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long>, JpaSpecificationExecutor<Student> {
    Optional<Student> findByEnrollmentNumber(String enrollmentNumber);
    Optional<Student> findByEnrollmentNumberAndPassword(String enrollmentNumber, String password);
    Optional<Student> findByEmail(String email);
    List<Student> findByNameContainingIgnoreCase(String name);
}
