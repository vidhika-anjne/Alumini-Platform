package com.minor.alumini_platform.repository;

import com.minor.alumini_platform.model.Meeting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MeetingRepository extends JpaRepository<Meeting, Long> {

    List<Meeting> findByMentorEnrollment(String mentorEnrollment);

    List<Meeting> findByMenteeEnrollment(String menteeEnrollment);

    @Query("SELECT m FROM Meeting m WHERE m.mentorEnrollment = ?1 OR m.menteeEnrollment = ?1")
    List<Meeting> findAllByUserEnrollment(String enrollNumber);
}
