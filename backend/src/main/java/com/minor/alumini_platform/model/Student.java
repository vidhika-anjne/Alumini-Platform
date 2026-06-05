package com.minor.alumini_platform.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import javax.persistence.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
// import com.minor.alumini_platform.enums.EmploymentStatus;
import com.minor.alumini_platform.enums.AccountStatus;
import com.minor.alumini_platform.enums.Status;
import com.minor.alumini_platform.enums.AlumniDecisionStatus;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

@Entity
@Table(name = "students", indexes = {
    @Index(name = "idx_student_email", columnList = "email"),
    @Index(name = "idx_student_department", columnList = "department"),
    @Index(name = "idx_student_status", columnList = "account_status"),
    @Index(name = "idx_student_created_at", columnList = "created_at")
})
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Enrollment number is unique → works as username
    @Column(nullable = false, unique = true)
    private String enrollmentNumber;
    @Column(nullable = false)
    private String name;
    @Column(nullable = false)
    private String password;

    @Enumerated(EnumType.STRING)
    private Status status = Status.PENDING;

    // public enum Status {
    //     PENDING, APPROVED, REJECTED
    // }
    @Column(nullable = false, unique = true)
    private String email;
    private Integer passingYear;
    private String bio;
    private String githubUrl;
    private String linkedinUrl;
    private String avatarUrl;

    @Column(nullable = false)
    private Integer xp = 0;

    @Column(nullable = false)
    private Integer streak = 0;

    @Column(nullable = false)
    private Integer problemsSolved = 0;

    private String department;

    @ElementCollection
    private List<String> skills;

    @Transient
    private String otp;

    @Column(nullable = false)
    private LocalDate expectedEndDate;

    @Enumerated(EnumType.STRING)
    private AlumniDecisionStatus alumniDecisionStatus = AlumniDecisionStatus.PENDING;

    @Enumerated(EnumType.STRING)
    @Column(name = "account_status", nullable = false)
    private AccountStatus accountStatus = AccountStatus.ACTIVE;

    private LocalDate nextPromptDate;

    private LocalDate actualAlumniDate;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // Getters & Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getEnrollmentNumber() { return enrollmentNumber; }
    public void setEnrollmentNumber(String enrollmentNumber) { this.enrollmentNumber = enrollmentNumber; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public Integer getPassingYear() { return passingYear; }
    public void setPassingYear(Integer passingYear) { this.passingYear = passingYear; }

    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }

    public String getGithubUrl() { return githubUrl; }
    public void setGithubUrl(String githubUrl) { this.githubUrl = githubUrl; }

    public String getLinkedinUrl() { return linkedinUrl; }
    public void setLinkedinUrl(String linkedinUrl) { this.linkedinUrl = linkedinUrl; }

    public String getAvatarUrl() { return avatarUrl; }
    public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }

    public Integer getXp() { return xp; }
    public void setXp(Integer xp) { this.xp = xp; }

    public Integer getStreak() { return streak; }
    public void setStreak(Integer streak) { this.streak = streak; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public List<String> getSkills() { return skills; }
    public void setSkills(List<String> skills) { this.skills = skills; }

    public String getOtp() { return otp; }
    public void setOtp(String otp) { this.otp = otp; }

    public LocalDate getExpectedEndDate() { return expectedEndDate; }
    public void setExpectedEndDate(LocalDate expectedEndDate) { this.expectedEndDate = expectedEndDate; }

    public AlumniDecisionStatus getAlumniDecisionStatus() { return alumniDecisionStatus; }
    public void setAlumniDecisionStatus(AlumniDecisionStatus alumniDecisionStatus) { this.alumniDecisionStatus = alumniDecisionStatus; }

    public LocalDate getNextPromptDate() { return nextPromptDate; }
    public void setNextPromptDate(LocalDate nextPromptDate) { this.nextPromptDate = nextPromptDate; }

    public LocalDate getActualAlumniDate() { return actualAlumniDate; }
    public void setActualAlumniDate(LocalDate actualAlumniDate) { this.actualAlumniDate = actualAlumniDate; }

    public AccountStatus getAccountStatus() { return accountStatus; }
    public void setAccountStatus(AccountStatus accountStatus) { this.accountStatus = accountStatus; }

    public Integer getProblemsSolved() { return problemsSolved; }
    public void setProblemsSolved(Integer problemsSolved) { this.problemsSolved = problemsSolved; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }

    public boolean needsAlumniPrompt(LocalDate today) {
        if (alumniDecisionStatus == AlumniDecisionStatus.CONFIRMED_ALUMNI) {
            return false;
        }
        if (expectedEndDate == null) {
            return false;
        }
        if (today.isBefore(expectedEndDate)) {
            return false;
        }
        if (alumniDecisionStatus == AlumniDecisionStatus.PENDING) {
            return true;
        }
        if (alumniDecisionStatus == AlumniDecisionStatus.DELAYED) {
            return nextPromptDate == null || today.isAfter(nextPromptDate) || today.isEqual(nextPromptDate);
        }
        return false;
    }

}
