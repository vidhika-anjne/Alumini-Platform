package com.minor.alumini_platform.controller;

import com.minor.alumini_platform.model.Meeting;
import com.minor.alumini_platform.repository.MeetingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/meetings")
public class MeetingController {

    @Autowired
    private MeetingRepository meetingRepository;

    @PostMapping
    public ResponseEntity<?> scheduleMeeting(@RequestBody Meeting meeting) {
        try {
            if (meeting.getMentorEnrollment() == null || meeting.getMentorEnrollment().isEmpty()) {
                return ResponseEntity.badRequest().body(new ErrorResponse("Mentor enrollment is required"));
            }
            if (meeting.getMeetingDate() == null) {
                return ResponseEntity.badRequest().body(new ErrorResponse("Meeting date is required"));
            }
            Meeting saved = meetingRepository.save(meeting);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(new ErrorResponse("Scheduling failed: " + e.getMessage()));
        }
    }

    // Inner class for consistent error mapping
    static class ErrorResponse {
        private String message;
        public ErrorResponse(String message) { this.message = message; }
        public String getMessage() { return message; }
    }

    @GetMapping("/user/{enrollment}")
    public ResponseEntity<List<Meeting>> getMeetings(@PathVariable String enrollment) {
        return ResponseEntity.ok(meetingRepository.findAllByUserEnrollment(enrollment));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMeeting(@PathVariable Long id) {
        meetingRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Meeting> updateStatus(@PathVariable Long id, @RequestParam String status) {
        return meetingRepository.findById(id).map(m -> {
            m.setStatus(status);
            return ResponseEntity.ok(meetingRepository.save(m));
        }).orElse(ResponseEntity.notFound().build());
    }
}
