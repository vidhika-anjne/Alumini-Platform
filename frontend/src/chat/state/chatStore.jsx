import { createContext, useCallback, useContext, useMemo, useReducer } from 'react'

const ChatStateContext = createContext(null)
const ChatDispatchContext = createContext(null)

const initialState = {
  conversationsById: {},
  conversationIds: [],
  activeConversationId: null,
  messagesByConversationId: {},
  connection: { status: 'disconnected', error: null },
}

const ensureMessageState = (state, conversationId) => {
  if (state.messagesByConversationId[conversationId]) return state
  return {
    ...state,
    messagesByConversationId: {
      ...state.messagesByConversationId,
      [conversationId]: {
        ids: [],
        byId: {},
        hasMore: true,
        nextCursor: null,
        isLoading: false,
        isLoadingMore: false,
      },
    },
  }
}

const normalizeConversation = (conversation) => ({
  ...conversation,
  conversationId: String(conversation.conversationId || conversation.id),
  latestMessageTime:
    conversation.latestMessageTime ||
    conversation.lastMessageAt ||
    conversation.lastMessage?.createdAt ||
    conversation.lastMessage?.sentAt ||
    null,
  latestMessage: conversation.latestMessage || conversation.lastMessage || null,
  conversationType: conversation.conversationType || conversation.type || 'PRIVATE',
  unreadCount: conversation.unreadCount || 0,
})

const upsertConversation = (state, conversation) => {
  const normalized = normalizeConversation(conversation)
  const id = normalized.conversationId
  const updated = {
    ...state.conversationsById[id],
    ...normalized,
  }

  const ids = state.conversationIds.includes(id)
    ? state.conversationIds
    : [id, ...state.conversationIds]

  return {
    ...state,
    conversationsById: { ...state.conversationsById, [id]: updated },
    conversationIds: ids,
  }
}

const chatReducer = (state, action) => {
  switch (action.type) {
    case 'SET_CONVERSATIONS': {
      const byId = {}
      const ids = []
      action.payload.forEach((conv) => {
        const normalized = normalizeConversation(conv)
        byId[normalized.conversationId] = normalized
        ids.push(normalized.conversationId)
      })
      return {
        ...state,
        conversationsById: byId,
        conversationIds: ids,
      }
    }
    case 'UPSERT_CONVERSATION':
      return upsertConversation(state, action.payload)
    case 'SET_ACTIVE_CONVERSATION':
      return { ...state, activeConversationId: action.payload }
    case 'SET_CONNECTION_STATUS':
      return { ...state, connection: action.payload }
    case 'SET_MESSAGES_LOADING': {
      const next = ensureMessageState(state, action.payload.conversationId)
      return {
        ...next,
        messagesByConversationId: {
          ...next.messagesByConversationId,
          [action.payload.conversationId]: {
            ...next.messagesByConversationId[action.payload.conversationId],
            isLoading: action.payload.isLoading,
          },
        },
      }
    }
    case 'SET_MESSAGES_LOADING_MORE': {
      const next = ensureMessageState(state, action.payload.conversationId)
      return {
        ...next,
        messagesByConversationId: {
          ...next.messagesByConversationId,
          [action.payload.conversationId]: {
            ...next.messagesByConversationId[action.payload.conversationId],
            isLoadingMore: action.payload.isLoadingMore,
          },
        },
      }
    }
    case 'REPLACE_MESSAGES_PAGE': {
      const { conversationId, messages, hasMore, nextCursor } = action.payload
      const next = ensureMessageState(state, conversationId)
      const byId = {}
      const ids = []
      messages.forEach((msg) => {
        const id = String(msg.id)
        byId[id] = msg
        ids.push(id)
      })
      return {
        ...next,
        messagesByConversationId: {
          ...next.messagesByConversationId,
          [conversationId]: {
            ...next.messagesByConversationId[conversationId],
            ids,
            byId,
            hasMore,
            nextCursor,
          },
        },
      }
    }
    case 'PREPEND_MESSAGES_PAGE': {
      const { conversationId, messages, hasMore, nextCursor } = action.payload
      const next = ensureMessageState(state, conversationId)
      const existing = next.messagesByConversationId[conversationId]
      const byId = { ...existing.byId }
      const ids = [...existing.ids]
      messages.forEach((msg) => {
        const id = String(msg.id)
        if (!byId[id]) {
          byId[id] = msg
          ids.unshift(id)
        }
      })
      return {
        ...next,
        messagesByConversationId: {
          ...next.messagesByConversationId,
          [conversationId]: {
            ...existing,
            ids,
            byId,
            hasMore,
            nextCursor,
          },
        },
      }
    }
    case 'APPEND_MESSAGE': {
      const { conversationId, message } = action.payload
      const next = ensureMessageState(state, conversationId)
      const existing = next.messagesByConversationId[conversationId]
      const id = String(message.id)
      if (existing.byId[id]) return next
      return {
        ...next,
        messagesByConversationId: {
          ...next.messagesByConversationId,
          [conversationId]: {
            ...existing,
            ids: [...existing.ids, id],
            byId: { ...existing.byId, [id]: message },
          },
        },
      }
    }
    case 'UPDATE_MESSAGE': {
      const { conversationId, message } = action.payload
      const next = ensureMessageState(state, conversationId)
      const existing = next.messagesByConversationId[conversationId]
      const id = String(message.id)
      return {
        ...next,
        messagesByConversationId: {
          ...next.messagesByConversationId,
          [conversationId]: {
            ...existing,
            byId: { ...existing.byId, [id]: { ...existing.byId[id], ...message } },
          },
        },
      }
    }
    case 'REPLACE_MESSAGE_BY_CLIENT_ID': {
      const { conversationId, clientMessageId, message } = action.payload
      const next = ensureMessageState(state, conversationId)
      const existing = next.messagesByConversationId[conversationId]
      const matchedId = existing.ids.find(
        (id) => existing.byId[id]?.clientMessageId === clientMessageId
      )

      if (!matchedId) {
        return chatReducer(next, { type: 'APPEND_MESSAGE', payload: { conversationId, message } })
      }

      const updatedById = {
        ...existing.byId,
        [matchedId]: { ...existing.byId[matchedId], ...message, id: matchedId },
      }

      return {
        ...next,
        messagesByConversationId: {
          ...next.messagesByConversationId,
          [conversationId]: {
            ...existing,
            byId: updatedById,
          },
        },
      }
    }
    case 'UPDATE_MESSAGE_STATUS': {
      // payload: { conversationId, messageIds: string[], deliveryStatus: string }
      // OR       { conversationId, messageId: string, deliveryStatus: string }
      // OR       { conversationId, markAllRead: true, deliveryStatus: 'READ' }
      const { conversationId: cid, messageIds, messageId, deliveryStatus, markAllRead } = action.payload
      const next = ensureMessageState(state, cid)
      const existing = next.messagesByConversationId[cid]
      const ids = markAllRead
        ? existing.ids           // upgrade every message in store
        : (messageIds || (messageId ? [String(messageId)] : []))
      if (ids.length === 0) return next
      const updatedById = { ...existing.byId }
      ids.forEach((id) => {
        const strId = String(id)
        if (updatedById[strId]) {
          updatedById[strId] = { ...updatedById[strId], deliveryStatus }
        }
      })
      return {
        ...next,
        messagesByConversationId: {
          ...next.messagesByConversationId,
          [cid]: { ...existing, byId: updatedById },
        },
      }
    }
    case 'MARK_CONVERSATION_READ': {
      const { conversationId } = action.payload
      const conversation = state.conversationsById[conversationId]
      if (!conversation) return state
      return {
        ...state,
        conversationsById: {
          ...state.conversationsById,
          [conversationId]: { ...conversation, unreadCount: 0 },
        },
      }
    }
    default:
      return state
  }
}

export function ChatProvider({ children }) {
  const [state, dispatch] = useReducer(chatReducer, initialState)
  const stableDispatch = useCallback((action) => dispatch(action), [])

  const stateValue = useMemo(() => state, [state])
  return (
    <ChatDispatchContext.Provider value={stableDispatch}>
      <ChatStateContext.Provider value={stateValue}>{children}</ChatStateContext.Provider>
    </ChatDispatchContext.Provider>
  )
}

export const useChatState = () => {
  const ctx = useContext(ChatStateContext)
  if (!ctx) throw new Error('useChatState must be used within ChatProvider')
  return ctx
}

export const useChatDispatch = () => {
  const ctx = useContext(ChatDispatchContext)
  if (!ctx) throw new Error('useChatDispatch must be used within ChatProvider')
  return ctx
}
