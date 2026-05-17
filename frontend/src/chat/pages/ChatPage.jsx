import { useMemo, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import api from '../../api/client'
import { ChatProvider } from '../state/chatStore'
import { useChatConversations } from '../hooks/useChatConversations'
import { useChatMessages } from '../hooks/useChatMessages'
import { useChatSocket } from '../hooks/useChatSocket'
import ConversationList from '../components/ConversationList'
import ConversationListSkeleton from '../components/ConversationListSkeleton'
import MessageList from '../components/MessageList'
import ChatHeader from '../components/ChatHeader'
import ChatComposer from '../components/ChatComposer'

const ChatLayout = () => {
  const { token, user } = useAuth()
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const themed = (darkClass, lightClass) => (isDark ? darkClass : lightClass)
  const currentId = useMemo(
    () => user?.enrollmentNumber || user?.alumniId || user?.id || '',
    [user]
  )

  const baseURL = api.defaults.baseURL || 'http://localhost:8080'

  const {
    conversations,
    activeConversationId,
    isLoading,
    loadConversations,
    selectConversation,
  } = useChatConversations()

  const activeConversation = conversations.find(
    (conv) => conv.conversationId === activeConversationId
  )

  const { messages, messageState, loadMore, markRead, optimisticSend } = useChatMessages({
    conversationId: activeConversationId,
    currentUserId: currentId,
  })

  const socket = useChatSocket({ baseURL, token, currentUserId: currentId })

  const [input, setInput] = useState('')

  const sendMessage = () => {
    if (!activeConversationId || !currentId || !input.trim()) return
    const { tempId } = optimisticSend({
      conversationId: activeConversationId,
      senderId: String(currentId),
      content: input.trim(),
    })

    socket.sendMessage({
      conversationId: activeConversationId,
      senderId: String(currentId),
      content: input.trim(),
      clientMessageId: tempId,
    })

    setInput('')
  }

  const onLoadMore = () => {
    if (messageState.hasMore) loadMore()
  }

  const isConnected = socket?.client?.connected
  const headerTimestamp =
    activeConversation?.latestMessageTime || activeConversation?.updatedAt || null

  const activeParticipant = activeConversation?.participants?.find(
    (p) => String(p.userId) !== String(currentId)
  )

  const chatTexture = isDark
    ? 'radial-gradient(circle at 15% 20%, rgba(56,189,248,0.07), transparent 40%)'
    : 'radial-gradient(circle at 10% 15%, rgba(56,189,248,0.18), transparent 45%)'

  return (
    <div
      className={`relative isolate min-h-[calc(100vh-80px)] overflow-hidden ${themed(
        'bg-slate-950 text-slate-50',
        'bg-sky-50 text-slate-900'
      )}`}
    >
      <div
        className={`pointer-events-none absolute inset-0 ${themed(
          'bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),_transparent_55%)]',
          'bg-[radial-gradient(circle_at_top,_rgba(96,165,250,0.25),_transparent_45%)]'
        )}`}
      />
      <div
        className={`pointer-events-none absolute inset-0 blur-3xl ${themed(
          'bg-[radial-gradient(circle_at_85%_15%,_rgba(248,250,252,0.12),_transparent_40%)]',
          'bg-[radial-gradient(circle_at_20%_80%,_rgba(14,165,233,0.15),_transparent_45%)]'
        )}`}
      />
      <div className="relative mx-auto flex h-full min-h-[calc(100vh-80px)] max-w-6xl flex-col gap-6 px-4 py-6 lg:flex-row lg:px-8">
        <aside
          className={`order-2 flex flex-col rounded-3xl border p-5 shadow-[0_25px_60px_rgba(2,6,23,0.6)] backdrop-blur-2xl lg:order-1 lg:h-full lg:w-80 ${themed(
            'border-white/10 bg-slate-900/40 text-slate-50',
            'border-slate-200/80 bg-white/80 text-slate-900'
          )}`}
        >
          <div>
            <p className="text-[11px] uppercase tracking-[0.4em] text-slate-500">Inbox</p>
            <h2 className={`mt-1 text-2xl font-semibold ${themed('text-white','text-slate-900')}`}>
              Messages
            </h2>
          </div>
          {isLoading ? (
            <ConversationListSkeleton themed={themed} />
          ) : conversations.length === 0 ? (
            <div
              className={`mt-6 rounded-2xl border border-dashed px-4 py-6 text-center text-sm text-slate-500 ${themed(
                'border-white/10 bg-transparent',
                'border-slate-200 bg-white/70'
              )}`}
            >
              No conversations yet.
            </div>
          ) : (
            <div className="mt-3 flex-1 overflow-hidden">
              <ConversationList
                conversations={conversations}
                currentUserId={currentId}
                selectedId={activeConversationId}
                onSelect={selectConversation}
                themed={themed}
              />
            </div>
          )}
          <button
            className={`mt-4 rounded-2xl border px-4 py-2 text-xs uppercase tracking-[0.3em] ${themed(
              'border-white/10 text-slate-300',
              'border-slate-200 text-slate-600'
            )}`}
            onClick={loadConversations}
          >
            Refresh
          </button>
        </aside>

        <section
          className={`order-1 flex flex-1 flex-col overflow-hidden rounded-3xl border shadow-[0_25px_60px_rgba(2,6,23,0.65)] backdrop-blur-3xl lg:order-2 ${themed(
            'border-white/10 bg-slate-900/30 text-slate-50',
            'border-slate-200 bg-white/90 text-slate-900'
          )}`}
        >
          {activeConversation ? (
            <>
              <ChatHeader
                participant={activeParticipant}
                isConnected={isConnected}
                isTyping={false}
                themed={themed}
                headerTimestamp={headerTimestamp}
              />
              <div
                className="relative flex-1 overflow-hidden"
                style={{ backgroundImage: chatTexture }}
              >
                <MessageList
                  messages={messages}
                  currentUserId={currentId}
                  themed={themed}
                  onLoadMore={onLoadMore}
                  hasMore={messageState.hasMore}
                  isLoadingMore={messageState.isLoadingMore}
                />
              </div>
              <ChatComposer
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onSend={sendMessage}
                themed={themed}
                disabled={!isConnected}
              />
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center text-slate-400">
              <div className={`rounded-full border p-8 text-5xl ${themed('border-white/10 bg-white/5','border-slate-200 bg-white')}`}>💬</div>
              <h2 className={`text-2xl font-semibold ${themed('text-white','text-slate-900')}`}>Select a conversation</h2>
              <p className="max-w-sm text-sm text-slate-500">
                Choose a conversation from the sidebar to start chatting.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default function ChatPage() {
  return (
    <ChatProvider>
      <ChatLayout />
    </ChatProvider>
  )
}
