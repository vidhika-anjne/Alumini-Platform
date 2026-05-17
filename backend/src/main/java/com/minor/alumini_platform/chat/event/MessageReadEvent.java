package com.minor.alumini_platform.chat.event;

public class MessageReadEvent {
    private final Long conversationId;
    private final String userId;
    private final Long messageId;

    public MessageReadEvent(Long conversationId, String userId, Long messageId) {
        this.conversationId = conversationId;
        this.userId = userId;
        this.messageId = messageId;
    }

    public Long getConversationId() { return conversationId; }
    public String getUserId() { return userId; }
    public Long getMessageId() { return messageId; }
}
