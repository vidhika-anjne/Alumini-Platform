package com.minor.alumini_platform.chat.websocket;

import com.minor.alumini_platform.chat.event.ConversationUpdatedEvent;
import com.minor.alumini_platform.chat.event.MessageReadEvent;
import com.minor.alumini_platform.chat.event.MessageSentEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

@Component
public class ChatWebSocketListener {

    private static final Logger logger = LoggerFactory.getLogger(ChatWebSocketListener.class);

    private final SimpMessagingTemplate messagingTemplate;

    public ChatWebSocketListener(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    @EventListener
    public void onMessageSent(MessageSentEvent event) {
        String destination = "/topic/conversations/" + event.getConversationId();
        messagingTemplate.convertAndSend(destination, event.getMessage());
        logger.debug("chat.ws.message.sent convId={} dest={}", event.getConversationId(), destination);
    }

    @EventListener
    public void onMessageRead(MessageReadEvent event) {
        String destination = "/topic/conversations/" + event.getConversationId() + "/read";
        messagingTemplate.convertAndSend(destination, event);
        logger.debug("chat.ws.message.read convId={} userId={}", event.getConversationId(), event.getUserId());
    }

    @EventListener
    public void onConversationUpdated(ConversationUpdatedEvent event) {
        String destination = "/topic/conversations/" + event.getConversationId() + "/meta";
        messagingTemplate.convertAndSend(destination, event);
        logger.debug("chat.ws.conversation.updated convId={}", event.getConversationId());
    }
}
