package com.minor.alumini_platform.chat.dto;

import com.minor.alumini_platform.chat.model.ConversationRole;
import com.minor.alumini_platform.chat.model.ConversationType;
import java.time.LocalDateTime;
import java.util.List;

public class ConversationPreviewDto {
    public Long id;
    public ConversationType type;
    public Long lastMessageId;
    public LocalDateTime lastMessageAt;
    public MessageDto lastMessage;
    public int unreadCount;
    public boolean muted;
    public boolean archived;
    public ConversationRole role;
    public List<ParticipantPreviewDto> participants;
}
