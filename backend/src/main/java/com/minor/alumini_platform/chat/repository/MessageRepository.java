package com.minor.alumini_platform.chat.repository;


import com.minor.alumini_platform.chat.model.DeliveryStatus;
import com.minor.alumini_platform.chat.model.Message;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface MessageRepository extends JpaRepository<Message, Long> {
    List<Message> findByConversationIdOrderByCreatedAtAsc(Long conversationId, Pageable pageable);

    /**
     * Finds messages OLDER than the specified cursor (id < cursor).
     * Returns messages in DESC order (newest first) which will be sorted by service.
     * The cursor message itself is EXCLUDED to prevent duplicates.
     */
    @Query("SELECT m FROM Message m WHERE m.conversation.id = :convId AND m.id < :cursor ORDER BY m.id DESC")
    List<Message> findOlderMessages(@Param("convId") Long conversationId, @Param("cursor") Long cursor, Pageable pageable);
    
    /**
     * Finds the latest messages for a conversation.
     * Returns messages in DESC order (newest first) which will be sorted by service.
     */
    @Query("SELECT m FROM Message m WHERE m.conversation.id = :convId ORDER BY m.id DESC")
    List<Message> findLatestMessages(@Param("convId") Long conversationId, Pageable pageable);

    long countByConversationId(Long conversationId);

    long countByConversationIdAndIdGreaterThan(Long conversationId, Long messageId);

    Optional<Message> findTopByConversationIdOrderByIdDesc(Long conversationId);

    @Query(value = "SELECT m.conversation_id AS conversationId, COUNT(*) AS unreadCount " +
            "FROM messages m " +
            "JOIN conversation_members cm ON cm.conversation_id = m.conversation_id " +
            "WHERE cm.user_id = :userId " +
            "AND m.id > COALESCE(cm.last_read_message_id, 0) " +
            "GROUP BY m.conversation_id", nativeQuery = true)
    List<UnreadCountProjection> findUnreadCountsByUserId(@Param("userId") String userId);

    /**
     * Find all SENT messages in a set of conversations where the sender is NOT the reconnecting user.
     * These are messages "addressed to" the user that the user missed while offline.
     */
    @Query("SELECT m FROM Message m WHERE m.conversation.id IN :conversationIds " +
            "AND m.senderId <> :userId AND m.deliveryStatus = :status")
    List<Message> findByConversationIdsAndSenderNotAndStatus(
            @Param("conversationIds") List<Long> conversationIds,
            @Param("userId") String userId,
            @Param("status") DeliveryStatus status);

    /**
     * Bulk-update delivery status for a list of message IDs.
     */
    @Modifying
    @Query("UPDATE Message m SET m.deliveryStatus = :status WHERE m.id IN :ids")
    int bulkUpdateDeliveryStatus(@Param("ids") List<Long> ids, @Param("status") DeliveryStatus status);
}
