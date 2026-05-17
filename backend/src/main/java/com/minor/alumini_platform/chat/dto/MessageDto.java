package com.minor.alumini_platform.chat.dto;

import com.minor.alumini_platform.chat.model.DeliveryStatus;
import com.minor.alumini_platform.chat.model.MessageType;
import java.time.LocalDateTime;

public class MessageDto {
    public Long id;
    public Long conversationId;
    public String senderId;
    public String content;
    public String mediaUrl;
    public LocalDateTime createdAt;
    public LocalDateTime editedAt;
    public LocalDateTime deletedAt;
    public Long replyToMessageId;
    public MessageType messageType;
    public DeliveryStatus deliveryStatus;
}
