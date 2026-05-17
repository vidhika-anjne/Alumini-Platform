package com.minor.alumini_platform.chat.repository;

public interface UnreadCountProjection {
    Long getConversationId();
    Long getUnreadCount();
}
