// package com.minor.alumini_platform.chat.repository;


// import com.minor.alumini_platform.chat.model.Conversation;
// // import com.minor.alumini_platform.chat.model.ConversationParticipant;

// import org.springframework.data.jpa.repository.JpaRepository;
// import java.util.List;
// import java.util.Optional;

// public interface ConversationRepository extends JpaRepository<Conversation, Long> {
//     boolean existsByIdAndParticipantId(Long id, String participantId);
//     Optional<Conversation> findById(Long id);
//     // List<ConversationParticipant> findByConversationId(Long conversationId);
//     List<Conversation> findByParticipantsParticipantId(String participantId);
// }

package com.minor.alumini_platform.chat.repository;

import com.minor.alumini_platform.chat.model.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Optional;

public interface ConversationRepository extends JpaRepository<Conversation, Long> {

    // Find all conversations where a given user is a participant
       List<Conversation> findByMembersUserId(String userId);

    @Query("SELECT DISTINCT c FROM Conversation c LEFT JOIN FETCH c.members WHERE c.type = 'PRIVATE' " +
           "AND EXISTS (SELECT m1 FROM ConversationMember m1 WHERE m1.conversation = c AND m1.userId = :u1) " +
           "AND EXISTS (SELECT m2 FROM ConversationMember m2 WHERE m2.conversation = c AND m2.userId = :u2)")
    Optional<Conversation> findPrivateBetween(@Param("u1") String u1, @Param("u2") String u2);

    @Query("SELECT DISTINCT c FROM Conversation c LEFT JOIN FETCH c.members WHERE c.id = :id")
    Optional<Conversation> findByIdWithMembers(@Param("id") Long id);

    @Query("SELECT DISTINCT c FROM Conversation c " +
           "LEFT JOIN FETCH c.members m " +
           "WHERE EXISTS (SELECT cm FROM ConversationMember cm WHERE cm.conversation = c AND cm.userId = :userId)")
    List<Conversation> findAllByUserIdWithMembers(@Param("userId") String userId);

    @Query("SELECT c FROM Conversation c JOIN ConversationMember cm ON cm.conversation = c " +
           "WHERE cm.userId = :userId " +
           "ORDER BY c.lastMessageAt DESC, c.id DESC")
    List<Conversation> findLatestForUser(@Param("userId") String userId, Pageable pageable);

    @Query("SELECT c FROM Conversation c JOIN ConversationMember cm ON cm.conversation = c " +
           "WHERE cm.userId = :userId " +
           "AND (c.lastMessageAt < :cursorAt OR (c.lastMessageAt = :cursorAt AND c.id < :cursorId)) " +
           "ORDER BY c.lastMessageAt DESC, c.id DESC")
    List<Conversation> findByUserWithCursor(@Param("userId") String userId,
                                            @Param("cursorAt") java.time.LocalDateTime cursorAt,
                                            @Param("cursorId") Long cursorId,
                                            Pageable pageable);
}
