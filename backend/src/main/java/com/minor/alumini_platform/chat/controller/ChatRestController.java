package com.minor.alumini_platform.chat.controller;

import com.minor.alumini_platform.chat.dto.ConversationPreviewDto;
import com.minor.alumini_platform.chat.dto.CursorPageResponse;
import com.minor.alumini_platform.chat.dto.MarkReadRequest;
import com.minor.alumini_platform.chat.dto.MessageDto;
import com.minor.alumini_platform.chat.dto.SendMessageRequest;
import com.minor.alumini_platform.chat.model.Conversation;
import com.minor.alumini_platform.chat.service.ConversationQueryService;
import com.minor.alumini_platform.chat.service.ConversationService;
import com.minor.alumini_platform.chat.service.MessageService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;

@RestController
@RequestMapping("/api/chat")
public class ChatRestController {

    private static final Logger logger = LoggerFactory.getLogger(ChatRestController.class);

    private final ConversationService conversationService;
    private final ConversationQueryService conversationQueryService;
    private final MessageService messageService;

    public ChatRestController(ConversationService conversationService,
                              ConversationQueryService conversationQueryService,
                              MessageService messageService) {
        this.conversationService = conversationService;
        this.conversationQueryService = conversationQueryService;
        this.messageService = messageService;
    }

    @GetMapping("/conversations")
    public CursorPageResponse<ConversationPreviewDto> getConversations(
            @RequestParam(required = false) String cursor,
            @RequestParam(defaultValue = "20") int limit,
            Principal principal) {
        String userId = requireUser(principal);
        return conversationQueryService.getConversationPreviews(userId, cursor, limit);
    }

    @PostMapping("/conversations/private/{targetId}")
    public ConversationPreviewDto createPrivateConversation(@PathVariable String targetId, Principal principal) {
        String userId = requireUser(principal);
        Conversation conversation = conversationService.createPrivateConversation(userId, targetId);
        return conversationQueryService.getConversationPreview(conversation.getId(), userId);
    }

    @GetMapping("/conversations/{id}/messages")
    public CursorPageResponse<MessageDto> getMessages(
            @PathVariable Long id,
            @RequestParam(required = false) Long cursor,
            @RequestParam(defaultValue = "20") int limit,
            Principal principal) {
        String userId = requireUser(principal);
        return messageService.getMessagesWithCursor(id, cursor, limit, userId);
    }

    @PostMapping("/conversations/{id}/read")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markRead(@PathVariable Long id, @RequestBody MarkReadRequest request, Principal principal) {
        String userId = requireUser(principal);
        if (request == null || request.messageId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "messageId is required");
        }
        messageService.markRead(id, request.messageId, userId);
        logger.debug("chat.read convId={} messageId={} userId={}", id, request.messageId, userId);
    }

    @PostMapping("/messages")
    public MessageDto sendMessage(@RequestBody SendMessageRequest request, Principal principal) {
        String userId = requireUser(principal);
        return messageService.sendMessage(request, userId);
    }

    private String requireUser(Principal principal) {
        if (principal == null || principal.getName() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not authenticated");
        }
        return principal.getName();
    }
}
