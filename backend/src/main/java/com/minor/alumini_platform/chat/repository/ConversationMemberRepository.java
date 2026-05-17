package com.minor.alumini_platform.chat.repository;

import com.minor.alumini_platform.chat.model.ConversationMember;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ConversationMemberRepository extends JpaRepository<ConversationMember, Long> {

    List<ConversationMember> findByConversationId(Long conversationId);

    List<ConversationMember> findByConversationIdIn(Collection<Long> conversationIds);

    List<ConversationMember> findByUserId(String userId);

    boolean existsByConversationIdAndUserId(Long conversationId, String userId);

    Optional<ConversationMember> findByConversationIdAndUserId(Long conversationId, String userId);
}
