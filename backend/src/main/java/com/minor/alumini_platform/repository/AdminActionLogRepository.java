package com.minor.alumini_platform.repository;

import com.minor.alumini_platform.model.AdminActionLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdminActionLogRepository extends JpaRepository<AdminActionLog, Long> {
}
