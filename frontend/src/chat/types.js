/**
 * @typedef {Object} ParticipantPreview
 * @property {string} userId
 * @property {string} [name]
 * @property {string} [avatarUrl]
 */

/**
 * @typedef {Object} MessageDto
 * @property {number|string} id
 * @property {string} conversationId
 * @property {string} senderId
 * @property {string} content
 * @property {string|null} [mediaUrl]
 * @property {string} createdAt
 * @property {string|null} [editedAt]
 * @property {string|null} [deletedAt]
 * @property {string|null} [replyToMessageId]
 * @property {"TEXT"|"MEDIA"|"SYSTEM"} [messageType]
 * @property {"SENDING"|"SENT"|"DELIVERED"|"READ"|"FAILED"} [deliveryStatus]
 * @property {string} [clientMessageId]
 */

/**
 * @typedef {Object} ConversationPreviewDto
 * @property {string} conversationId
 * @property {"PRIVATE"|"GROUP"} conversationType
 * @property {ParticipantPreview[]} participants
 * @property {MessageDto|null} [latestMessage]
 * @property {string|null} [latestMessageTime]
 * @property {number} [unreadCount]
 * @property {string|null} [lastReadMessageId]
 */

export const ChatTypes = {};
