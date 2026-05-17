package com.minor.alumini_platform.chat.service;

import com.minor.alumini_platform.chat.dto.CursorPageResponse;
import com.minor.alumini_platform.chat.dto.MessageDto;
import com.minor.alumini_platform.chat.dto.SendMessageRequest;
import com.minor.alumini_platform.chat.event.ChatEventPublisher;
import com.minor.alumini_platform.chat.model.Conversation;
import com.minor.alumini_platform.chat.model.ConversationMember;
import com.minor.alumini_platform.chat.model.ConversationType;
import com.minor.alumini_platform.chat.model.DeliveryStatus;
import com.minor.alumini_platform.chat.model.Message;
import com.minor.alumini_platform.chat.model.MessageType;
import com.minor.alumini_platform.chat.repository.ConversationMemberRepository;
import com.minor.alumini_platform.chat.repository.ConversationRepository;
import com.minor.alumini_platform.chat.repository.MessageRepository;
import com.minor.alumini_platform.service.ConnectionService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class MessageService {

    private static final Logger logger = LoggerFactory.getLogger(MessageService.class);

    private final MessageRepository messageRepository;
    private final ConversationRepository conversationRepository;
    private final ConversationMemberRepository memberRepository;
    private final ConnectionService connectionService;
    private final ConversationService conversationService;
    private final ChatEventPublisher eventPublisher;

    public MessageService(MessageRepository messageRepository,
                          ConversationRepository conversationRepository,
                          ConversationMemberRepository memberRepository,
                          ConnectionService connectionService,
                          ConversationService conversationService,
                          ChatEventPublisher eventPublisher) {
        this.messageRepository = messageRepository;
        this.conversationRepository = conversationRepository;
        this.memberRepository = memberRepository;
        this.connectionService = connectionService;
        this.conversationService = conversationService;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public MessageDto sendMessage(SendMessageRequest req, String authenticatedUser) {
        if (authenticatedUser == null || !authenticatedUser.equals(req.senderId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sender does not match authenticated user");
        }

        if ((req.content == null || req.content.trim().isEmpty()) &&
                (req.mediaUrl == null || req.mediaUrl.trim().isEmpty())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Either content or mediaUrl must be provided");
        }

        Conversation conversation = conversationService.getConversation(req.conversationId);
        conversationService.ensureMember(req.conversationId, req.senderId);

        if (conversation.getType() == ConversationType.PRIVATE) {
            String otherUserId = memberRepository.findByConversationId(req.conversationId).stream()
                    .map(ConversationMember::getUserId)
                    .filter(userId -> !userId.equals(req.senderId))
                    .findFirst()
                    .orElse(null);

            if (otherUserId != null && !connectionService.areConnected(req.senderId, otherUserId)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Users are not connected");
            }
        }

        Message message = new Message();
        message.setConversation(conversation);
        message.setSenderId(req.senderId);
        message.setContent(req.content);
        message.setMediaUrl(req.mediaUrl);
        message.setReplyToMessageId(req.replyToMessageId);
        message.setMessageType(resolveMessageType(req));
        message.setDeliveryStatus(DeliveryStatus.SENT);
        message.setCreatedAt(LocalDateTime.now());

        Message saved = messageRepository.save(message);

        conversation.setLastMessageId(saved.getId());
        conversation.setLastMessageAt(saved.getCreatedAt());
        conversationRepository.save(conversation);

        memberRepository.findByConversationIdAndUserId(req.conversationId, req.senderId)
                .ifPresent(member -> {
                    member.setLastReadMessageId(saved.getId());
                    memberRepository.save(member);
                });

        MessageDto dto = toDto(saved);
        eventPublisher.messageSent(conversation.getId(), dto);
        eventPublisher.conversationUpdated(conversation.getId());

        logger.info("chat.message.sent convId={} messageId={} senderId={}",
                conversation.getId(), saved.getId(), saved.getSenderId());
        return dto;
    }

    /**
     * Fetches messages with cursor-based pagination for WhatsApp-style infinite scroll.
     * 
     * Contract:
     * - If cursor is null: returns the LATEST 'limit' messages (newest ones)
     * - If cursor is provided: returns 'limit' messages OLDER than the cursor (id < cursor)
     * - Messages are ALWAYS returned in chronological order (oldest → newest by ID)
     * - Cursor message itself is EXCLUDED to prevent duplicates
     * 
     * @param conversationId The conversation to fetch messages from
     * @param cursor The message ID to fetch older messages from (null for initial load)
     * @param limit Maximum number of messages to return
     * @return List of messages in ascending order (oldest first)
     */
    @Transactional(readOnly = true)
    public CursorPageResponse<MessageDto> getMessagesWithCursor(Long conversationId, Long cursor, int limit, String userId) {
        conversationService.ensureMember(conversationId, userId);
        List<Message> messages;
        int pageSize = limit + 1;
        if (cursor == null || cursor == 0) {
            messages = messageRepository.findLatestMessages(conversationId, PageRequest.of(0, pageSize));
        } else {
            messages = messageRepository.findOlderMessages(conversationId, cursor, PageRequest.of(0, pageSize));
        }

        boolean hasMore = messages.size() > limit;
        if (hasMore) {
            messages = messages.subList(0, limit);
        }

        List<MessageDto> result = messages.stream()
                .sorted(Comparator.comparing(Message::getId))
                .map(this::toDto)
                .collect(Collectors.toList());

        String nextCursor = null;
        if (hasMore && !result.isEmpty()) {
            nextCursor = result.get(0).id.toString();
        }

        return CursorPageResponse.of(result, nextCursor, hasMore);
    }

    @Transactional
    public MessageDto updateDeliveryStatus(Long messageId, DeliveryStatus status, String userId) {
        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Message not found"));

        conversationService.ensureMember(message.getConversation().getId(), userId);

        message.setDeliveryStatus(status);
        Message saved = messageRepository.save(message);

        logger.info("chat.message.status convId={} messageId={} status={} userId={}",
                saved.getConversation().getId(), saved.getId(), status, userId);
        return toDto(saved);
    }

    @Transactional
    public void markRead(Long conversationId, Long messageId, String userId) {
        ConversationMember member = conversationService.getMemberOrThrow(conversationId, userId);
        Long current = Optional.ofNullable(member.getLastReadMessageId()).orElse(0L);
        if (messageId != null && messageId > current) {
            member.setLastReadMessageId(messageId);
            memberRepository.save(member);
            eventPublisher.messageRead(conversationId, userId, messageId);
        }
    }

    public MessageDto toDto(Message message) {
        MessageDto dto = new MessageDto();
        dto.id = message.getId();
        dto.conversationId = message.getConversation().getId();
        dto.senderId = message.getSenderId();
        dto.content = message.getContent();
        dto.mediaUrl = message.getMediaUrl();
        dto.createdAt = message.getCreatedAt();
        dto.editedAt = message.getEditedAt();
        dto.deletedAt = message.getDeletedAt();
        dto.replyToMessageId = message.getReplyToMessageId();
        dto.messageType = message.getMessageType();
        dto.deliveryStatus = message.getDeliveryStatus();
        return dto;
    }

    private MessageType resolveMessageType(SendMessageRequest req) {
        if (req.messageType != null) {
            try {
                return MessageType.valueOf(req.messageType.toUpperCase());
            } catch (IllegalArgumentException ignored) {
                return MessageType.TEXT;
            }
        }
        if (req.mediaUrl != null && !req.mediaUrl.isBlank()) {
            return MessageType.MEDIA;
        }
        return MessageType.TEXT;
    }
}
