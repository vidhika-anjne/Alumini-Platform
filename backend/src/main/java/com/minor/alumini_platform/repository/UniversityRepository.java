package com.minor.alumini_platform.repository;

import com.minor.alumini_platform.model.University;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UniversityRepository extends JpaRepository<University, Long> {
    Optional<University> findByEmail(String email);
    Optional<University> findByUniversityCode(String universityCode);
}
