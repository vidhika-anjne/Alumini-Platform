package com.minor.alumini_platform.chat.event;

public class ConversationUpdatedEvent {
    private final Long conversationId;

    public ConversationUpdatedEvent(Long conversationId) {
        this.conversationId = conversationId;
    }

    public Long getConversationId() { return conversationId; }
}
