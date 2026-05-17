package com.minor.alumini_platform.chat.service;

import com.minor.alumini_platform.chat.model.Conversation;
import com.minor.alumini_platform.chat.model.ConversationMember;
import com.minor.alumini_platform.chat.model.ConversationRole;
import com.minor.alumini_platform.chat.model.ConversationType;
import com.minor.alumini_platform.chat.repository.ConversationMemberRepository;
import com.minor.alumini_platform.chat.repository.ConversationRepository;
import com.minor.alumini_platform.service.ConnectionService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class ConversationService {

    private static final Logger logger = LoggerFactory.getLogger(ConversationService.class);

    private final ConversationRepository conversationRepository;
    private final ConversationMemberRepository memberRepository;
    private final ConnectionService connectionService;

    public ConversationService(ConversationRepository conversationRepository,
                               ConversationMemberRepository memberRepository,
                               ConnectionService connectionService) {
        this.conversationRepository = conversationRepository;
        this.memberRepository = memberRepository;
        this.connectionService = connectionService;
    }

    @Transactional
    public Conversation createPrivateConversation(String creatorId, String targetId) {
        if (!connectionService.areConnected(creatorId, targetId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Users are not connected");
        }

        Optional<Conversation> existing = conversationRepository.findPrivateBetween(creatorId, targetId);
        if (existing.isPresent()) {
            return existing.get();
        }

        LocalDateTime now = LocalDateTime.now();
        Conversation conversation = new Conversation();
        conversation.setType(ConversationType.PRIVATE);
        conversation.setCreatedBy(creatorId);
        conversation.setLastMessageAt(now);

        Conversation saved = conversationRepository.save(conversation);

        ConversationMember creator = new ConversationMember();
        creator.setConversation(saved);
        creator.setUserId(creatorId);
        creator.setRole(ConversationRole.OWNER);
        creator.setJoinedAt(now);

        ConversationMember target = new ConversationMember();
        target.setConversation(saved);
        target.setUserId(targetId);
        target.setRole(ConversationRole.MEMBER);
        target.setJoinedAt(now);

        memberRepository.save(creator);
        memberRepository.save(target);

        logger.info("chat.conversation.created type=PRIVATE convId={} creatorId={} targetId={}",
                saved.getId(), creatorId, targetId);

        return saved;
    }

    @Transactional(readOnly = true)
    public Conversation getConversation(Long conversationId) {
        return conversationRepository.findById(conversationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Conversation not found"));
    }

    @Transactional(readOnly = true)
    public ConversationMember getMemberOrThrow(Long conversationId, String userId) {
        return memberRepository.findByConversationIdAndUserId(conversationId, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "User is not a member"));
    }

    @Transactional(readOnly = true)
    public void ensureMember(Long conversationId, String userId) {
        if (!memberRepository.existsByConversationIdAndUserId(conversationId, userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "User is not a member");
        }
    }
}

