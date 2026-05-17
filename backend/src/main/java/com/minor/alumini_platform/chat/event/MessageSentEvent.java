package com.minor.alumini_platform.chat.event;

import com.minor.alumini_platform.chat.dto.MessageDto;

public class MessageSentEvent {
    private final Long conversationId;
    private final MessageDto message;

    public MessageSentEvent(Long conversationId, MessageDto message) {
        this.conversationId = conversationId;
        this.message = message;
    }

    public Long getConversationId() { return conversationId; }
    public MessageDto getMessage() { return message; }
}
