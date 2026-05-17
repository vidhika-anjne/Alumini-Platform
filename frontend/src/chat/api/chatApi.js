import api from '../../api/client'

export const fetchConversations = ({ cursor, limit } = {}) => {
  const params = {}
  if (cursor) params.cursor = cursor
  if (limit) params.limit = limit
  return api.get('/api/chat/conversations', { params })
}

export const fetchMessages = ({ conversationId, cursor, limit }) => {
  const params = {}
  if (cursor) params.cursor = cursor
  if (limit) params.limit = limit
  return api.get(`/api/chat/conversations/${conversationId}/messages`, { params })
}

export const createPrivateConversation = (targetId) =>
  api.post(`/api/chat/conversations/private/${encodeURIComponent(targetId)}`)

export const markConversationRead = ({ conversationId, messageId }) =>
  api.post(`/api/chat/conversations/${conversationId}/read`, { messageId })
