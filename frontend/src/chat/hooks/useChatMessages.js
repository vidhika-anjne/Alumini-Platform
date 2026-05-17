import { useCallback, useEffect, useMemo } from 'react'
import { fetchMessages, markConversationRead } from '../api/chatApi'
import { useChatDispatch, useChatState } from '../state/chatStore'

const DEFAULT_PAGE_SIZE = 20

export const useChatMessages = ({ conversationId, currentUserId }) => {
  const dispatch = useChatDispatch()
  const { messagesByConversationId } = useChatState()

  const messageState = messagesByConversationId[conversationId] || {
    ids: [],
    byId: {},
    hasMore: true,
    nextCursor: null,
    isLoading: false,
    isLoadingMore: false,
  }

  const messages = useMemo(
    () => messageState.ids.map((id) => messageState.byId[id]).filter(Boolean),
    [messageState.byId, messageState.ids]
  )

  const loadInitial = useCallback(async () => {
    if (!conversationId) return
    dispatch({ type: 'SET_MESSAGES_LOADING', payload: { conversationId, isLoading: true } })
    try {
      const { data } = await fetchMessages({
        conversationId,
        limit: DEFAULT_PAGE_SIZE,
      })
      const page = data?.items ? data.items : data?.messages || data || []
      dispatch({
        type: 'REPLACE_MESSAGES_PAGE',
        payload: {
          conversationId,
          messages: page,
          hasMore: data?.hasMore ?? page.length === DEFAULT_PAGE_SIZE,
          nextCursor: data?.nextCursor ?? null,
        },
      })
    } finally {
      dispatch({ type: 'SET_MESSAGES_LOADING', payload: { conversationId, isLoading: false } })
    }
  }, [conversationId, dispatch])

  const loadMore = useCallback(async () => {
    if (!conversationId || messageState.isLoadingMore || !messageState.hasMore) return
    dispatch({ type: 'SET_MESSAGES_LOADING_MORE', payload: { conversationId, isLoadingMore: true } })
    try {
      const { data } = await fetchMessages({
        conversationId,
        cursor: messageState.nextCursor || messageState.ids[0],
        limit: DEFAULT_PAGE_SIZE,
      })
      const page = data?.items ? data.items : data?.messages || data || []
      dispatch({
        type: 'PREPEND_MESSAGES_PAGE',
        payload: {
          conversationId,
          messages: page,
          hasMore: data?.hasMore ?? page.length === DEFAULT_PAGE_SIZE,
          nextCursor: data?.nextCursor ?? null,
        },
      })
    } finally {
      dispatch({ type: 'SET_MESSAGES_LOADING_MORE', payload: { conversationId, isLoadingMore: false } })
    }
  }, [conversationId, dispatch, messageState.hasMore, messageState.ids, messageState.isLoadingMore, messageState.nextCursor])

  useEffect(() => {
    loadInitial()
  }, [loadInitial])

  const markRead = useCallback(async () => {
    if (!conversationId || messages.length === 0) return
    const lastMessage = messages[messages.length - 1]
    if (!lastMessage?.id) return
    await markConversationRead({ conversationId, messageId: lastMessage.id })
    dispatch({ type: 'MARK_CONVERSATION_READ', payload: { conversationId } })
  }, [conversationId, dispatch, messages])

  const optimisticSend = useCallback(
    (draft) => {
      const tempId = `temp-${Date.now()}`
      const optimistic = {
        ...draft,
        id: tempId,
        deliveryStatus: 'SENDING',
        createdAt: new Date().toISOString(),
      }
      dispatch({ type: 'APPEND_MESSAGE', payload: { conversationId, message: optimistic } })
      return { optimistic, tempId }
    },
    [conversationId, dispatch]
  )

  return {
    messages,
    messageState,
    loadInitial,
    loadMore,
    markRead,
    optimisticSend,
  }
}
