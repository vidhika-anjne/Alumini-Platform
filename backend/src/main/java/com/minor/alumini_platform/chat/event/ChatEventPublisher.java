package com.minor.alumini_platform.chat.event;

import com.minor.alumini_platform.chat.dto.MessageDto;

public interface ChatEventPublisher {
    void messageSent(Long conversationId, MessageDto message);
    void messageRead(Long conversationId, String userId, Long messageId);
    void conversationUpdated(Long conversationId);
}
