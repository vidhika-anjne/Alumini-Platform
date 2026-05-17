package com.minor.alumini_platform.chat.controller;

import com.minor.alumini_platform.chat.dto.SendMessageRequest;
import com.minor.alumini_platform.chat.dto.TypingStatus;
import com.minor.alumini_platform.chat.dto.MessageStatusUpdate;
import com.minor.alumini_platform.chat.model.DeliveryStatus;
import com.minor.alumini_platform.chat.service.ConversationService;
import com.minor.alumini_platform.chat.service.MessageService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.handler.annotation.MessageExceptionHandler;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.annotation.SendToUser;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@Controller
public class ChatController {

    private static final Logger logger = LoggerFactory.getLogger(ChatController.class);

    private final MessageService messageService;
    private final SimpMessagingTemplate messagingTemplate;
    private final ConversationService conversationService;

    public ChatController(MessageService messageService, 
                          SimpMessagingTemplate messagingTemplate,
                          ConversationService conversationService) {
        this.messageService = messageService;
        this.messagingTemplate = messagingTemplate;
        this.conversationService = conversationService;
    }

    @MessageMapping("/chat.send")
    public void sendMessage(@Payload SendMessageRequest request, Principal principal) {
        String authenticatedUser = principal != null ? principal.getName() : null;
        messageService.sendMessage(request, authenticatedUser);
    }

    @MessageMapping("/chat.typing")
    public void handleTyping(@Payload TypingStatus typingStatus, Principal principal) {
        String authenticatedUser = principal != null ? principal.getName() : null;
        if (authenticatedUser == null || !authenticatedUser.equals(typingStatus.getSenderId())) {
            throw new SecurityException("Sender ID mismatch");
        }

        Long conversationId = Long.valueOf(typingStatus.getConversationId());
        conversationService.ensureMember(conversationId, authenticatedUser);
        messagingTemplate.convertAndSend(
                "/topic/conversations/" + conversationId + "/typing",
                typingStatus
        );
    }

    @MessageMapping("/chat.status")
    public void updateStatus(@Payload MessageStatusUpdate update, Principal principal) {
        String authenticatedUser = principal != null ? principal.getName() : null;
        if (authenticatedUser == null) {
            throw new SecurityException("User not authenticated");
        }

        DeliveryStatus status = DeliveryStatus.valueOf(update.getDeliveryStatus().toUpperCase());
        var updatedMessage = messageService.updateDeliveryStatus(update.getMessageId(), status, authenticatedUser);

        if (status == DeliveryStatus.READ && update.getConversationId() != null) {
            messageService.markRead(update.getConversationId(), update.getMessageId(), authenticatedUser);
        }

        if (update.getConversationId() != null) {
            messagingTemplate.convertAndSend(
                    "/topic/conversations/" + update.getConversationId() + "/status",
                    updatedMessage
            );
        }

        logger.debug("chat.ws.status.updated messageId={} status={} userId={}",
                update.getMessageId(), status, authenticatedUser);
    }

    @MessageExceptionHandler
    @SendToUser("/queue/errors")
    public Map<String, String> handleException(Throwable exception) {
        return Map.of("error", exception.getMessage());
    }
}
