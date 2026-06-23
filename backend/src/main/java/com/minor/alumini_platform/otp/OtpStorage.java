package com.minor.alumini_platform.otp;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Component;

import java.util.concurrent.TimeUnit;

@Component
public class OtpStorage {

    private final RedisTemplate<String, Object> redisTemplate;
    private final ObjectMapper objectMapper;

    private static final String OTP_KEY_PREFIX = "otp:";
    private static final String FAILED_ATTEMPTS_KEY_PREFIX = "failed_attempts:";
    private static final long OTP_EXPIRY_SECONDS = 5 * 60; // 5 minutes
    private static final long FAILED_ATTEMPTS_EXPIRY_SECONDS = 15 * 60; // 15 minutes

    public OtpStorage(RedisTemplate<String, Object> redisTemplate, ObjectMapper objectMapper) {
        this.redisTemplate = redisTemplate;
        this.objectMapper = objectMapper;
    }
    
    public void saveOtp(String email, String otp) {
        if (email == null) return;
        String key = OTP_KEY_PREFIX + email.trim().toLowerCase();
        redisTemplate.opsForValue().set(key, otp, OTP_EXPIRY_SECONDS, TimeUnit.SECONDS);
    }

    
    private static final int MAX_ATTEMPTS = 5;
    private static final long LOCKOUT_DURATION = 15 * 60 * 1000; 

    
    public boolean validateOtp(String email, String otp) {
        if (email == null || otp == null) return false;
        String key = OTP_KEY_PREFIX + email.trim().toLowerCase();
        
        // Check if account is locked
        String attemptsKey = FAILED_ATTEMPTS_KEY_PREFIX + email.trim().toLowerCase();
        FailedAttemptData attempts = (FailedAttemptData) redisTemplate.opsForValue().get(attemptsKey);
        if (attempts != null && System.currentTimeMillis() < attempts.lockUntil) {
            throw new SecurityException("Account locked due to too many failed attempts. Try again later.");
        }
        
        String storedOtp = (String) redisTemplate.opsForValue().get(key);
        if (storedOtp == null) {
            recordFailedAttempt(email);
            return false;
        }
        
        if (!otp.trim().equals(storedOtp)) {
            recordFailedAttempt(email);
            return false;
        }
        
        // Success - clear failed attempts and OTP
        redisTemplate.delete(attemptsKey);
        redisTemplate.delete(key);
        return true;
    }

    private static final long ATTEMPT_WINDOW = 15 * 60 * 1000; // 15 minutes
 
    private void recordFailedAttempt(String email) {
        String key = FAILED_ATTEMPTS_KEY_PREFIX + email.trim().toLowerCase();
        FailedAttemptData current = (FailedAttemptData) redisTemplate.opsForValue().get(key);
    
        // Reset if attempts are too old
        if (current != null && System.currentTimeMillis() - current.lockUntil > ATTEMPT_WINDOW) {
            current = null;
        }

        int count = (current != null) ? current.count + 1 : 1;

        if (count >= MAX_ATTEMPTS) {
            long lockUntil = System.currentTimeMillis() + LOCKOUT_DURATION;
            FailedAttemptData lockedData = new FailedAttemptData(count, lockUntil);
            redisTemplate.opsForValue().set(key, lockedData, FAILED_ATTEMPTS_EXPIRY_SECONDS, TimeUnit.SECONDS);
            redisTemplate.delete(OTP_KEY_PREFIX + email.trim().toLowerCase());
        } else {
            FailedAttemptData attemptData = new FailedAttemptData(count, System.currentTimeMillis());
            redisTemplate.opsForValue().set(key, attemptData, FAILED_ATTEMPTS_EXPIRY_SECONDS, TimeUnit.SECONDS);
        }
    }
 
    public void clearOtp(String email) {
        if (email == null) return;
        String key = OTP_KEY_PREFIX + email.trim().toLowerCase();
        String attemptsKey = FAILED_ATTEMPTS_KEY_PREFIX + email.trim().toLowerCase();
        redisTemplate.delete(key);
        redisTemplate.delete(attemptsKey);
    }

    private static class FailedAttemptData {
        private int count;
        private long lockUntil;

        public FailedAttemptData() {
        }

        public FailedAttemptData(int count, long lockUntil) {
            this.count = count;
            this.lockUntil = lockUntil;
        }

        public int getCount() {
            return count;
        }

        public void setCount(int count) {
            this.count = count;
        }

        public long getLockUntil() {
            return lockUntil;
        }

        public void setLockUntil(long lockUntil) {
            this.lockUntil = lockUntil;
        }
    }
}

