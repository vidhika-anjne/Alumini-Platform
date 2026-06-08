import SockJS from 'sockjs-client'
import { Client } from '@stomp/stompjs'

export class ChatSocket {
  constructor({ baseURL, getToken, onEvent, onStatus }) {
    this.baseURL = baseURL
    this.getToken = getToken
    this.onEvent = onEvent
    this.onStatus = onStatus
    this.client = null
    this.subscriptions = new Map()
  }

  connect() {
    if (this.client?.active) return
    const token = this.getToken?.()

    this.client = new Client({
      brokerURL: undefined,
      reconnectDelay: 3000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      webSocketFactory: () =>
        new SockJS(`${this.baseURL}/ws-chat?token=${encodeURIComponent(token || '')}`),
      onConnect: () => {
        this.onStatus?.({ status: 'connected' })
      },
      onDisconnect: () => {
        this.onStatus?.({ status: 'disconnected' })
      },
      onStompError: (error) => {
        this.onStatus?.({ status: 'error', error })
      },
      onWebSocketError: (error) => {
        this.onStatus?.({ status: 'error', error })
      },
    })

    this.onStatus?.({ status: 'connecting' })
    this.client.activate()
  }

  disconnect() {
    this.subscriptions.forEach((sub) => {
      if (Array.isArray(sub)) sub.forEach((s) => s.unsubscribe())
      else sub.unsubscribe()
    })
    this.subscriptions.clear()
    if (this.client?.active) {
      this.client.deactivate()
    }
  }

  subscribeConversation(conversationId) {
    if (!this.client?.connected) return
    if (this.subscriptions.has(conversationId)) return

    // Main messages topic
    const msgSub = this.client.subscribe(
      `/topic/conversations/${conversationId}`,
      (frame) => {
        try {
          const payload = JSON.parse(frame.body)
          this.onEvent?.({ conversationId, payload, eventType: 'MESSAGE' })
        } catch (e) { this.onStatus?.({ status: 'error', error: e }) }
      }
    )

    // Delivery status topic — DELIVERED (bulk, from reconnect) or READ (single)
    const statusSub = this.client.subscribe(
      `/topic/conversations/${conversationId}/status`,
      (frame) => {
        try {
          const payload = JSON.parse(frame.body)
          this.onEvent?.({ conversationId, payload, eventType: 'STATUS' })
        } catch (e) { this.onStatus?.({ status: 'error', error: e }) }
      }
    )

    // Read-receipt topic
    const readSub = this.client.subscribe(
      `/topic/conversations/${conversationId}/read`,
      (frame) => {
        try {
          const payload = JSON.parse(frame.body)
          this.onEvent?.({ conversationId, payload, eventType: 'READ' })
        } catch (e) { this.onStatus?.({ status: 'error', error: e }) }
      }
    )

    this.subscriptions.set(conversationId, [msgSub, statusSub, readSub])
  }

  unsubscribeConversation(conversationId) {
    const subs = this.subscriptions.get(conversationId)
    if (subs) {
      if (Array.isArray(subs)) subs.forEach((s) => s.unsubscribe())
      else subs.unsubscribe()
      this.subscriptions.delete(conversationId)
    }
  }

  sendMessage({ conversationId, senderId, content, mediaUrl, replyToMessageId, messageType, clientMessageId }) {
    if (!this.client?.connected) return
    const body = JSON.stringify({
      conversationId,
      senderId,
      content,
      mediaUrl: mediaUrl || null,
      replyToMessageId: replyToMessageId || null,
      messageType: messageType || 'TEXT',
      clientMessageId: clientMessageId || null,
    })

    this.client.publish({ destination: '/app/chat.send', body })
  }

  sendStatus({ messageId, conversationId, deliveryStatus }) {
    if (!this.client?.connected) return
    const body = JSON.stringify({ messageId, conversationId, deliveryStatus })
    this.client.publish({ destination: '/app/chat.status', body })
  }

  sendTyping({ conversationId, senderId, typing }) {
    if (!this.client?.connected) return
    const body = JSON.stringify({ conversationId: String(conversationId), senderId, typing })
    this.client.publish({ destination: '/app/chat.typing', body })
  }
}
