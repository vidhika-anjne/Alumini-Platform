package com.minor.alumini_platform.chat.event;

import com.minor.alumini_platform.chat.dto.MessageDto;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class SpringChatEventPublisher implements ChatEventPublisher {

    private final ApplicationEventPublisher publisher;

    public SpringChatEventPublisher(ApplicationEventPublisher publisher) {
        this.publisher = publisher;
    }

    @Override
    public void messageSent(Long conversationId, MessageDto message) {
        publisher.publishEvent(new MessageSentEvent(conversationId, message));
    }

    @Override
    public void messageRead(Long conversationId, String userId, Long messageId) {
        publisher.publishEvent(new MessageReadEvent(conversationId, userId, messageId));
    }

    @Override
    public void conversationUpdated(Long conversationId) {
        publisher.publishEvent(new ConversationUpdatedEvent(conversationId));
    }

    @Override
    public void messagesDelivered(Long conversationId, List<Long> messageIds) {
        publisher.publishEvent(new MessagesDeliveredEvent(conversationId, messageIds));
    }
}
