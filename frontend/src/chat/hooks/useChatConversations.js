import { useCallback, useEffect, useMemo, useState } from 'react'
import { fetchConversations, createPrivateConversation } from '../api/chatApi'
import { useChatDispatch, useChatState } from '../state/chatStore'

const sortByLatest = (a, b) => {
  const aTime = new Date(a.latestMessageTime || 0).getTime()
  const bTime = new Date(b.latestMessageTime || 0).getTime()
  return bTime - aTime
}

export const useChatConversations = () => {
  const { conversationsById, conversationIds, activeConversationId } = useChatState()
  const dispatch = useChatDispatch()
  const [isLoading, setIsLoading] = useState(false)

  const conversations = useMemo(() => {
    return conversationIds
      .map((id) => conversationsById[id])
      .filter(Boolean)
      .sort(sortByLatest)
  }, [conversationIds, conversationsById])

  const loadConversations = useCallback(async () => {
    setIsLoading(true)
    try {
      const { data } = await fetchConversations({ limit: 50 })
      const list = data?.items || data || []
      dispatch({ type: 'SET_CONVERSATIONS', payload: list })
    } finally {
      setIsLoading(false)
    }
  }, [dispatch])

  useEffect(() => {
    loadConversations()
  }, [loadConversations])

  const selectConversation = useCallback(
    (conversationId) => dispatch({ type: 'SET_ACTIVE_CONVERSATION', payload: conversationId }),
    [dispatch]
  )

  const startPrivateConversation = useCallback(
    async (targetUserId) => {
      const { data } = await createPrivateConversation(targetUserId)
      if (data) {
        dispatch({ type: 'UPSERT_CONVERSATION', payload: data })
        dispatch({ type: 'SET_ACTIVE_CONVERSATION', payload: String(data.conversationId || data.id) })
      }
      return data
    },
    [dispatch]
  )

  return {
    conversations,
    activeConversationId,
    isLoading,
    loadConversations,
    selectConversation,
    startPrivateConversation,
  }
}
