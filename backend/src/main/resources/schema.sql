-- ==========================================
-- ALUMNI PLATFORM DATABASE SCHEMA
-- ==========================================
-- Database: alumini_db
-- Character Set: utf8mb4
-- Collation: utf8mb4_unicode_ci
-- ==========================================

-- Drop existing tables if they exist (for fresh setup)
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS posts;
DROP TABLE IF EXISTS experiences;
DROP TABLE IF EXISTS connections;
DROP TABLE IF EXISTS search_profiles;
DROP TABLE IF EXISTS students_skills;
DROP TABLE IF EXISTS alumni;
DROP TABLE IF EXISTS students;
SET FOREIGN_KEY_CHECKS = 1;

-- ==========================================
-- ALUMNI TABLE
-- ==========================================
-- Stores information about alumni members of the institution
CREATE TABLE alumni (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    enrollment_number VARCHAR(50) NOT NULL UNIQUE COMMENT 'Unique enrollment identifier',
    name VARCHAR(255) NOT NULL COMMENT 'Full name of alumni',
    email VARCHAR(255) NOT NULL UNIQUE COMMENT 'Alumni email address',
    password VARCHAR(255) NOT NULL COMMENT 'BCrypt hashed password',
    passing_year VARCHAR(10) COMMENT 'Year of graduation (e.g., 2019)',
    department VARCHAR(100) COMMENT 'Department/Faculty (e.g., Computer Science)',
    bio TEXT COMMENT 'Professional biography (up to 1000 characters)',
    github_url VARCHAR(255) COMMENT 'GitHub profile URL',
    linkedin_url VARCHAR(255) COMMENT 'LinkedIn profile URL',
    avatar_url VARCHAR(255) COMMENT 'Profile picture URL (Cloudinary)',
    employment_status VARCHAR(50) COMMENT 'Employment status: EMPLOYED, SELF_EMPLOYED, SEEKING_OPPORTUNITIES, RETIRED',
    xp INT NOT NULL DEFAULT 0 COMMENT 'Experience points',
    streak INT NOT NULL DEFAULT 0 COMMENT 'Consecutive days active streak',
    problems_solved INT NOT NULL DEFAULT 0 COMMENT 'Total problems solved count',
    embedding_vector LONGTEXT COMMENT 'Pre-computed embedding vector for semantic search (JSON format)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_enrollment_number (enrollment_number),
    INDEX idx_email (email),
    INDEX idx_department (department),
    INDEX idx_employment_status (employment_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Alumni profiles';

-- ==========================================
-- STUDENTS TABLE
-- ==========================================
-- Stores information about current students
CREATE TABLE students (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    enrollment_number VARCHAR(50) NOT NULL UNIQUE COMMENT 'Unique enrollment identifier',
    name VARCHAR(255) NOT NULL COMMENT 'Full name of student',
    email VARCHAR(255) NOT NULL UNIQUE COMMENT 'Student email address',
    password VARCHAR(255) NOT NULL COMMENT 'BCrypt hashed password',
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING' COMMENT 'Account status: PENDING, APPROVED, REJECTED',
    passing_year INT COMMENT 'Expected graduation year',
    bio TEXT COMMENT 'Student biography',
    github_url VARCHAR(255) COMMENT 'GitHub profile URL',
    linkedin_url VARCHAR(255) COMMENT 'LinkedIn profile URL',
    avatar_url VARCHAR(255) COMMENT 'Profile picture URL (Cloudinary)',
    department VARCHAR(100) COMMENT 'Department/Faculty',
    xp INT NOT NULL DEFAULT 0 COMMENT 'Experience points',
    streak INT NOT NULL DEFAULT 0 COMMENT 'Consecutive days active streak',
    problems_solved INT NOT NULL DEFAULT 0 COMMENT 'Total problems solved count',
    expected_end_date DATE NOT NULL COMMENT 'Expected graduation date',
    alumni_decision_status VARCHAR(50) NOT NULL DEFAULT 'PENDING' COMMENT 'Alumni conversion status: PENDING, REMINDED, CONFIRMED_ALUMNI',
    next_prompt_date DATE COMMENT 'Date when next alumni prompt should be shown',
    actual_alumni_date DATE COMMENT 'Actual date of alumni conversion',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_enrollment_number (enrollment_number),
    INDEX idx_email (email),
    INDEX idx_status (status),
    INDEX idx_alumni_decision_status (alumni_decision_status),
    INDEX idx_expected_end_date (expected_end_date),
    INDEX idx_department (department)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Student profiles';

-- ==========================================
-- MEETINGS TABLE
-- ==========================================
-- Stores scheduled meetings between mentors (alumni) and mentees (students/alumni)
CREATE TABLE meetings (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    location VARCHAR(255) COMMENT 'Link to Zoom/Meet or physical location',
    meeting_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    mentor_enrollment VARCHAR(50) NOT NULL COMMENT 'Enrollment number of the mentor',
    mentee_enrollment VARCHAR(50) NOT NULL COMMENT 'Enrollment number of the mentee',
    status VARCHAR(50) NOT NULL DEFAULT 'SCHEDULED' COMMENT 'Status: SCHEDULED, COMPLETED, CANCELLED',
    meeting_link VARCHAR(255),
    is_live BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_mentor_enrollment (mentor_enrollment),
    INDEX idx_mentee_enrollment (mentee_enrollment),
    INDEX idx_meeting_date (meeting_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Scheduled meetings';

-- ==========================================
-- EXPERIENCE TABLE
-- ==========================================
-- Stores work experience records for alumni
CREATE TABLE experiences (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    alumni_id BIGINT NOT NULL COMMENT 'Reference to alumni',
    job_title VARCHAR(255) COMMENT 'Job title/position',
    company VARCHAR(255) COMMENT 'Company/Organization name',
    location VARCHAR(255) COMMENT 'Job location (city/country)',
    start_date DATE COMMENT 'Employment start date',
    end_date DATE COMMENT 'Employment end date (NULL if current)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (alumni_id) REFERENCES alumni(id) ON DELETE CASCADE,
    INDEX idx_alumni_id (alumni_id),
    INDEX idx_company (company)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Work experience records';

-- ==========================================
-- POSTS TABLE
-- ==========================================
-- Stores posts/updates created by alumni
CREATE TABLE posts (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    alumni_id BIGINT NOT NULL COMMENT 'Reference to alumni who created the post',
    content VARCHAR(1000) NOT NULL COMMENT 'Post text content',
    media_url VARCHAR(255) COMMENT 'Media file URL (Cloudinary - image or video)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (alumni_id) REFERENCES alumni(id) ON DELETE CASCADE,
    INDEX idx_alumni_id (alumni_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Alumni posts and updates';

-- ==========================================
-- CONNECTIONS TABLE
-- ==========================================
-- Stores connection requests and relationships between alumni and students
-- Connection rules:
--   - Alumni can connect with Alumni
--   - Alumni can connect with Students
--   - Students CANNOT connect with Students
CREATE TABLE connections (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    requester_id VARCHAR(50) NOT NULL COMMENT 'Enrollment number of requester (Alumni or Student)',
    receiver_id VARCHAR(50) NOT NULL COMMENT 'Enrollment number of receiver (Alumni)',
    status VARCHAR(50) NOT NULL COMMENT 'Connection status: PENDING, ACCEPTED, REJECTED, BLOCKED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_requester_receiver (requester_id, receiver_id),
    INDEX idx_requester_id (requester_id),
    INDEX idx_receiver_id (receiver_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Network connections between users';

-- ==========================================
-- SEARCH_PROFILES TABLE
-- ==========================================
-- Stores searchable profiles for semantic search functionality
-- Contains denormalized profile data optimized for AI search
CREATE TABLE search_profiles (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_type VARCHAR(50) NOT NULL COMMENT 'User type: STUDENT or ALUMNI',
    enrollment_number VARCHAR(50) NOT NULL UNIQUE COMMENT 'Reference to student or alumni',
    name VARCHAR(255) COMMENT 'User name for search results',
    avatar_url VARCHAR(255) COMMENT 'Profile avatar URL',
    searchable_text VARCHAR(3000) COMMENT 'Combined text for semantic search (name, bio, skills, etc.)',
    embedding_vector LONGTEXT COMMENT 'Vector embedding for semantic search (JSON format)',
    department VARCHAR(100) COMMENT 'Department for filtering',
    passing_year INT COMMENT 'Graduation year for filtering',
    current_company VARCHAR(255) COMMENT 'Current company for filtering',
    job_title VARCHAR(255) COMMENT 'Job title for filtering',
    active BOOLEAN NOT NULL DEFAULT TRUE COMMENT 'Whether profile is active for search',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_enrollment_number (enrollment_number),
    INDEX idx_user_type (user_type),
    INDEX idx_department (department),
    INDEX idx_passing_year (passing_year),
    INDEX idx_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Searchable profiles for semantic search';

-- ==========================================
-- STUDENTS_SKILLS TABLE
-- ==========================================
-- Many-to-Many table for student skills (supports ElementCollection in JPA)
-- Each student can have multiple skills
CREATE TABLE students_skills (
    student_id BIGINT NOT NULL COMMENT 'Reference to student',
    skills VARCHAR(255) NOT NULL COMMENT 'Skill name/tag',
    PRIMARY KEY (student_id, skills),
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    INDEX idx_student_id (student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Student skills mapping';

-- ==========================================
-- INDEXES FOR PERFORMANCE
-- ==========================================
-- Alumni table indexes for common queries
CREATE INDEX idx_alumni_name_search ON alumni(name);
CREATE INDEX idx_alumni_employment_search ON alumni(employment_status, passing_year);

-- Students table indexes for common queries
CREATE INDEX idx_student_name_search ON students(name);
CREATE INDEX idx_student_department_search ON students(department, passing_year);

-- Connections table indexes for network queries
CREATE INDEX idx_connections_by_receiver ON connections(receiver_id, status);
CREATE INDEX idx_connections_by_requester ON connections(requester_id, status);

-- ==========================================
-- VIEWS FOR EASIER QUERYING
-- ==========================================

-- View combining alumni with their connection count
CREATE VIEW alumni_with_stats AS
SELECT 
    a.id,
    a.enrollment_number,
    a.name,
    a.email,
    a.department,
    a.employment_status,
    a.passing_year,
    COUNT(DISTINCT e.id) as experience_count,
    COUNT(DISTINCT p.id) as post_count,
    COUNT(DISTINCT c.id) as connection_count
FROM alumni a
LEFT JOIN experiences e ON a.id = e.alumni_id
LEFT JOIN posts p ON a.id = p.alumni_id
LEFT JOIN connections c ON (a.enrollment_number = c.requester_id OR a.enrollment_number = c.receiver_id) 
    AND c.status = 'ACCEPTED'
GROUP BY a.id;

-- View for students nearing graduation
CREATE VIEW students_nearing_graduation AS
SELECT 
    s.id,
    s.enrollment_number,
    s.name,
    s.email,
    s.department,
    s.expected_end_date,
    DATEDIFF(s.expected_end_date, CURDATE()) as days_until_graduation,
    s.alumni_decision_status
FROM students s
WHERE s.status = 'APPROVED'
  AND DATEDIFF(s.expected_end_date, CURDATE()) <= 180
  AND DATEDIFF(s.expected_end_date, CURDATE()) > 0
ORDER BY s.expected_end_date ASC;

-- ==========================================
-- DATA INTEGRITY CONSTRAINTS
-- ==========================================
-- All foreign keys already defined above with proper cascade rules
-- - experiences cascade delete when alumni is deleted
-- - posts cascade delete when alumni is deleted
-- - students_skills cascade delete when student is deleted

-- ==========================================
-- SAMPLE DATA STRUCTURE COMMENT
-- ==========================================
-- Alumni demo data should be inserted from: src/main/resources/sql/alumni_data.sql
-- Students demo data should be inserted from: src/main/resources/sql/student_data.sql
-- 
-- Password for all demo accounts: 'password123' (BCrypt hashed)
-- BCrypt Hash: $2a$10$8.UnVuG9HHgffUDAlk8q2OuVGkqRzgVymGe07xd00DMxs.TVuHOn2
-- ==========================================

SELECT 'Database schema for Alumni Platform created successfully!' as Status;
