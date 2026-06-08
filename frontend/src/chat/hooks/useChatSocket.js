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
      onEvent: ({ conversationId, payload, eventType }) => {
        // ── New message ──────────────────────────────────────────────────
        if (eventType === 'MESSAGE') {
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
          }
          return
        }

        // ── Delivery status update (SENT→DELIVERED bulk, or individual READ) ──
        if (eventType === 'STATUS') {
          // payload: { conversationId, messageIds: [...], deliveryStatus: 'DELIVERED' }
          //       or: { conversationId, messageId, deliveryStatus, ... } (single from ChatController)
          const ids = payload.messageIds || (payload.id ? [payload.id] : [])
          if (ids.length > 0) {
            dispatch({
              type: 'UPDATE_MESSAGE_STATUS',
              payload: {
                conversationId,
                messageIds: ids.map(String),
                deliveryStatus: payload.deliveryStatus,
              },
            })
          }
          return
        }

        // ── Read receipt ─────────────────────────────────────────────────
        if (eventType === 'READ') {
          // The other user has read up to a given message — mark ALL our sent messages as READ
          dispatch({
            type: 'UPDATE_MESSAGE_STATUS',
            payload: {
              conversationId,
              markAllRead: true,      // reducer will handle all messages in this conv
              deliveryStatus: 'READ',
            },
          })
          dispatch({ type: 'MARK_CONVERSATION_READ', payload: { conversationId } })
          return
        }

        // ── Legacy / meta events (conversation updated) ───────────────────
        if (payload?.eventType === 'CONVERSATION_UPDATED' || payload?.latestMessage) {
          dispatch({ type: 'UPSERT_CONVERSATION', payload })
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
