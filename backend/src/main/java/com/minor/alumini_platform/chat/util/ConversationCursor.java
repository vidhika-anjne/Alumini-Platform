package com.minor.alumini_platform.chat.util;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;

public class ConversationCursor {
    private final LocalDateTime lastMessageAt;
    private final Long conversationId;

    private ConversationCursor(LocalDateTime lastMessageAt, Long conversationId) {
        this.lastMessageAt = lastMessageAt;
        this.conversationId = conversationId;
    }

    public LocalDateTime getLastMessageAt() { return lastMessageAt; }
    public Long getConversationId() { return conversationId; }

    public static ConversationCursor from(String cursor) {
        if (cursor == null || cursor.isBlank()) {
            return null;
        }
        String[] parts = cursor.split(":", 2);
        if (parts.length != 2) {
            throw new IllegalArgumentException("Invalid cursor format");
        }
        long epochMillis = Long.parseLong(parts[0]);
        long id = Long.parseLong(parts[1]);
        LocalDateTime lastMessageAt = LocalDateTime.ofInstant(Instant.ofEpochMilli(epochMillis), ZoneOffset.UTC);
        return new ConversationCursor(lastMessageAt, id);
    }

    public static String toCursor(LocalDateTime lastMessageAt, Long conversationId) {
        if (lastMessageAt == null || conversationId == null) {
            return null;
        }
        long epochMillis = lastMessageAt.toInstant(ZoneOffset.UTC).toEpochMilli();
        return epochMillis + ":" + conversationId;
    }
}
