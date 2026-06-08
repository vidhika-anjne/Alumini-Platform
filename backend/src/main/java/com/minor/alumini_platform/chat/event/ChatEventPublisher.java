package com.minor.alumini_platform.chat.event;

import com.minor.alumini_platform.chat.dto.MessageDto;
import java.util.List;

public interface ChatEventPublisher {
    void messageSent(Long conversationId, MessageDto message);
    void messageRead(Long conversationId, String userId, Long messageId);
    void conversationUpdated(Long conversationId);
    /** Fired when messages are bulk-upgraded from SENT → DELIVERED on receiver reconnect */
    void messagesDelivered(Long conversationId, List<Long> messageIds);
}
