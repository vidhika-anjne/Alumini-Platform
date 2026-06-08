package com.minor.alumini_platform.chat.websocket;

import com.minor.alumini_platform.chat.event.ChatEventPublisher;
import com.minor.alumini_platform.chat.model.DeliveryStatus;
import com.minor.alumini_platform.chat.model.Message;
import com.minor.alumini_platform.chat.repository.ConversationMemberRepository;
import com.minor.alumini_platform.chat.repository.MessageRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.socket.messaging.SessionConnectedEvent;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Listens for WebSocket CONNECTED events.
 * When a user reconnects, finds all messages that were SENT (but not yet DELIVERED)
 * addressed to that user and bulk-upgrades them to DELIVERED, then notifies senders.
 */
@Component
public class UserConnectListener {

    private static final Logger logger = LoggerFactory.getLogger(UserConnectListener.class);

    private final ConversationMemberRepository memberRepository;
    private final MessageRepository messageRepository;
    private final ChatEventPublisher eventPublisher;

    public UserConnectListener(ConversationMemberRepository memberRepository,
                               MessageRepository messageRepository,
                               ChatEventPublisher eventPublisher) {
        this.memberRepository = memberRepository;
        this.messageRepository = messageRepository;
        this.eventPublisher = eventPublisher;
    }

    @EventListener
    @Transactional
    public void onUserConnected(SessionConnectedEvent event) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());
        Principal principal = accessor.getUser();
        if (principal == null || principal.getName() == null) return;

        String userId = principal.getName();

        // 1. Find all conversations the user belongs to
        List<Long> conversationIds = memberRepository.findByUserId(userId)
                .stream()
                .map(member -> member.getConversation().getId())
                .collect(Collectors.toList());

        if (conversationIds.isEmpty()) return;

        // 2. Find all SENT messages in those conversations NOT sent by this user
        List<Message> pendingMessages = messageRepository
                .findByConversationIdsAndSenderNotAndStatus(conversationIds, userId, DeliveryStatus.SENT);

        if (pendingMessages.isEmpty()) return;

        // 3. Bulk-update them to DELIVERED in the database
        List<Long> messageIds = pendingMessages.stream().map(Message::getId).collect(Collectors.toList());
        messageRepository.bulkUpdateDeliveryStatus(messageIds, DeliveryStatus.DELIVERED);

        // 4. Group by conversation and fire events so the sender's WS client is notified
        Map<Long, List<Long>> byConversation = pendingMessages.stream()
                .collect(Collectors.groupingBy(
                        m -> m.getConversation().getId(),
                        Collectors.mapping(Message::getId, Collectors.toList())
                ));

        byConversation.forEach((convId, ids) -> {
            eventPublisher.messagesDelivered(convId, ids);
            logger.info("chat.delivered.on.connect userId={} convId={} count={}", userId, convId, ids.size());
        });
    }
}
