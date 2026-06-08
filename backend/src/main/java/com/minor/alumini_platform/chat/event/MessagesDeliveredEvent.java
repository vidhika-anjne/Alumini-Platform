package com.minor.alumini_platform.chat.event;

import java.util.List;

/** Fired when one or more messages are upgraded SENT → DELIVERED in a conversation. */
public class MessagesDeliveredEvent {
    private final Long conversationId;
    private final List<Long> messageIds;

    public MessagesDeliveredEvent(Long conversationId, List<Long> messageIds) {
        this.conversationId = conversationId;
        this.messageIds = messageIds;
    }

    public Long getConversationId() { return conversationId; }
    public List<Long> getMessageIds() { return messageIds; }
}
