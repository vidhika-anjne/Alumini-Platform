package com.minor.alumini_platform.chat.service;

import com.minor.alumini_platform.chat.dto.ConversationPreviewDto;
import com.minor.alumini_platform.chat.dto.CursorPageResponse;
import com.minor.alumini_platform.chat.dto.MessageDto;
import com.minor.alumini_platform.chat.dto.ParticipantPreviewDto;
import com.minor.alumini_platform.chat.model.Conversation;
import com.minor.alumini_platform.chat.model.ConversationMember;
import com.minor.alumini_platform.chat.model.ConversationType;
import com.minor.alumini_platform.chat.repository.ConversationMemberRepository;
import com.minor.alumini_platform.chat.repository.ConversationRepository;
import com.minor.alumini_platform.chat.repository.MessageRepository;
import com.minor.alumini_platform.chat.repository.UnreadCountProjection;
import com.minor.alumini_platform.chat.util.ConversationCursor;
import com.minor.alumini_platform.repository.SearchProfileRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class ConversationQueryService {

    private static final Logger logger = LoggerFactory.getLogger(ConversationQueryService.class);

    private final ConversationRepository conversationRepository;
    private final ConversationMemberRepository memberRepository;
    private final MessageRepository messageRepository;
    private final MessageService messageService;
    private final SearchProfileRepository searchProfileRepository;

    public ConversationQueryService(ConversationRepository conversationRepository,
                                    ConversationMemberRepository memberRepository,
                                    MessageRepository messageRepository,
                                    MessageService messageService,
                                    SearchProfileRepository searchProfileRepository) {
        this.conversationRepository = conversationRepository;
        this.memberRepository = memberRepository;
        this.messageRepository = messageRepository;
        this.messageService = messageService;
        this.searchProfileRepository = searchProfileRepository;
    }

    @Transactional(readOnly = true)
    public CursorPageResponse<ConversationPreviewDto> getConversationPreviews(String userId, String cursor, int limit) {
        ConversationCursor parsedCursor = ConversationCursor.from(cursor);
        int pageSize = limit + 1;

        List<Conversation> conversations;
        if (parsedCursor == null) {
            conversations = conversationRepository.findLatestForUser(userId, PageRequest.of(0, pageSize));
        } else {
            conversations = conversationRepository.findByUserWithCursor(
                    userId,
                    parsedCursor.getLastMessageAt(),
                    parsedCursor.getConversationId(),
                    PageRequest.of(0, pageSize)
            );
        }

        boolean hasMore = conversations.size() > limit;
        if (hasMore) {
            conversations = conversations.subList(0, limit);
        }

        List<Long> conversationIds = conversations.stream().map(Conversation::getId).collect(Collectors.toList());
        Map<Long, List<ConversationMember>> membersByConversation = new HashMap<>();
        if (!conversationIds.isEmpty()) {
            memberRepository.findByConversationIdIn(conversationIds)
                    .forEach(member -> membersByConversation
                            .computeIfAbsent(member.getConversation().getId(), id -> new ArrayList<>())
                            .add(member));
        }

        Map<String, ParticipantPreviewDto> participantProfiles = buildParticipantProfiles(membersByConversation.values());

        Map<Long, MessageDto> lastMessages = new HashMap<>();
        List<Long> lastMessageIds = conversations.stream()
                .map(Conversation::getLastMessageId)
                .filter(id -> id != null)
                .collect(Collectors.toList());
        if (!lastMessageIds.isEmpty()) {
            messageRepository.findAllById(lastMessageIds)
                    .forEach(message -> lastMessages.put(message.getId(), messageService.toDto(message)));
        }

        Map<Long, Long> unreadCounts = new HashMap<>();
        List<UnreadCountProjection> counts = messageRepository.findUnreadCountsByUserId(userId);
        for (UnreadCountProjection projection : counts) {
            unreadCounts.put(projection.getConversationId(), projection.getUnreadCount());
        }

        List<ConversationPreviewDto> previews = conversations.stream()
            .map(conversation -> toPreview(conversation, membersByConversation.get(conversation.getId()), lastMessages,
                unreadCounts, userId, participantProfiles))
            .collect(Collectors.toList());

        String nextCursor = null;
        if (hasMore && !previews.isEmpty()) {
            Conversation lastConversation = conversations.get(conversations.size() - 1);
            nextCursor = ConversationCursor.toCursor(lastConversation.getLastMessageAt(), lastConversation.getId());
        }

        logger.debug("chat.conversation.list userId={} items={} hasMore={}", userId, previews.size(), hasMore);
        return CursorPageResponse.of(previews, nextCursor, hasMore);
    }

    public ConversationPreviewDto getConversationPreview(Long conversationId, String userId) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new IllegalArgumentException("Conversation not found"));

        List<ConversationMember> members = memberRepository.findByConversationId(conversationId);
        Map<String, ParticipantPreviewDto> participantProfiles = buildParticipantProfiles(List.of(members));

        Map<Long, MessageDto> lastMessages = new HashMap<>();
        if (conversation.getLastMessageId() != null) {
            messageRepository.findById(conversation.getLastMessageId())
                    .ifPresent(message -> lastMessages.put(message.getId(), messageService.toDto(message)));
        }

        Map<Long, Long> unreadCounts = new HashMap<>();
        List<UnreadCountProjection> counts = messageRepository.findUnreadCountsByUserId(userId);
        for (UnreadCountProjection projection : counts) {
            unreadCounts.put(projection.getConversationId(), projection.getUnreadCount());
        }

        return toPreview(conversation, members, lastMessages, unreadCounts, userId, participantProfiles);
    }

    private ConversationPreviewDto toPreview(Conversation conversation,
                                             List<ConversationMember> members,
                                             Map<Long, MessageDto> lastMessages,
                                             Map<Long, Long> unreadCounts,
                                             String currentUserId,
                                             Map<String, ParticipantPreviewDto> participantProfiles) {
        ConversationPreviewDto dto = new ConversationPreviewDto();
        dto.id = conversation.getId();
        dto.type = conversation.getType();
        dto.lastMessageId = conversation.getLastMessageId();
        dto.lastMessageAt = conversation.getLastMessageAt();
        dto.lastMessage = conversation.getLastMessageId() != null ? lastMessages.get(conversation.getLastMessageId()) : null;
        dto.unreadCount = unreadCounts.getOrDefault(conversation.getId(), 0L).intValue();

        List<ConversationMember> resolvedMembers = members != null ? members : List.of();
        dto.participants = resolvedMembers.stream()
            .map(member -> toParticipantPreview(member, participantProfiles))
            .collect(Collectors.toList());

        resolvedMembers.stream()
                .filter(member -> member.getUserId().equals(currentUserId))
                .findFirst()
                .ifPresent(member -> {
                    dto.muted = member.isMuted();
                    dto.archived = member.isArchived();
                    dto.role = member.getRole();
                });

        return dto;
    }

    private Map<String, ParticipantPreviewDto> buildParticipantProfiles(Collection<List<ConversationMember>> memberLists) {
        Set<String> userIds = new HashSet<>();
        for (List<ConversationMember> members : memberLists) {
            for (ConversationMember member : members) {
                userIds.add(member.getUserId());
            }
        }

        Map<String, ParticipantPreviewDto> result = new HashMap<>();
        if (userIds.isEmpty()) {
            return result;
        }

        searchProfileRepository.findByEnrollmentNumberIn(new ArrayList<>(userIds))
                .forEach(profile -> {
                    ParticipantPreviewDto dto = new ParticipantPreviewDto();
                    dto.userId = profile.getEnrollmentNumber();
                    dto.name = profile.getName();
                    dto.avatarUrl = profile.getAvatarUrl();
                    dto.userType = profile.getUserType() != null ? profile.getUserType().name() : null;
                    result.put(profile.getEnrollmentNumber(), dto);
                });

        return result;
    }

    private ParticipantPreviewDto toParticipantPreview(ConversationMember member,
                                                       Map<String, ParticipantPreviewDto> participantProfiles) {
        ParticipantPreviewDto cached = participantProfiles.get(member.getUserId());
        if (cached != null) {
            return cached;
        }

        ParticipantPreviewDto fallback = new ParticipantPreviewDto();
        fallback.userId = member.getUserId();
        fallback.name = member.getUserId();
        return fallback;
    }
}
