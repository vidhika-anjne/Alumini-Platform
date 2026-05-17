import { useEffect, useMemo, useRef } from 'react'
import { ChatSocket } from '../ws/chatSocket'
import { useChatDispatch, useChatState } from '../state/chatStore'

export const useChatSocket = ({ baseURL, token, currentUserId }) => {
  const dispatch = useChatDispatch()
  const { activeConversationId } = useChatState()
  const socketRef = useRef(null)

  const socket = useMemo(() => {
    if (socketRef.current) return socketRef.current
    socketRef.current = new ChatSocket({
      baseURL,
      getToken: () => token,
      onStatus: (status) => dispatch({ type: 'SET_CONNECTION_STATUS', payload: status }),
      onEvent: ({ conversationId, payload }) => {
        const message = payload.message || payload
        if (message?.senderId || message?.content) {
          dispatch({ type: 'APPEND_MESSAGE', payload: { conversationId, message } })
          dispatch({
            type: 'UPSERT_CONVERSATION',
            payload: {
              conversationId,
              latestMessage: message,
              latestMessageTime: message.createdAt || message.sentAt,
              unreadCount:
                message.senderId === currentUserId
                  ? 0
                  : (payload.unreadCount ?? null),
            },
          })
          return
        }

        if (payload?.eventType === 'MESSAGE_READ' || payload?.lastReadMessageId) {
          dispatch({ type: 'MARK_CONVERSATION_READ', payload: { conversationId } })
        }

        if (payload?.eventType === 'CONVERSATION_UPDATED' || payload?.latestMessage) {
          dispatch({ type: 'UPSERT_CONVERSATION', payload: payload })
        }
      },
    })

    return socketRef.current
  }, [baseURL, currentUserId, dispatch, token])

  useEffect(() => {
    if (!token) return
    socket.connect()
    return () => socket.disconnect()
  }, [socket, token])

  useEffect(() => {
    if (!activeConversationId) return
    socket.subscribeConversation(activeConversationId)
    return () => socket.unsubscribeConversation(activeConversationId)
  }, [activeConversationId, socket])

  return socket
}
