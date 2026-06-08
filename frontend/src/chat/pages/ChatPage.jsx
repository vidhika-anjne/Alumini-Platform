import { useMemo, useState, useEffect, useRef } from 'react'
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
    startPrivateConversation,
  } = useChatConversations()

  const [connections, setConnections] = useState([])
  const [loadingConnections, setLoadingConnections] = useState(false)

  useEffect(() => {
    const fetchConnections = async () => {
      setLoadingConnections(true)
      try {
        const res = await api.get('/api/v1/connections/mine/users')
        setConnections(res.data || [])
      } catch (err) {
        console.error("Failed to fetch connections", err)
      } finally {
        setLoadingConnections(false)
      }
    }
    fetchConnections()
  }, [])

  const activeConversation = conversations.find(
    (conv) => conv.conversationId === activeConversationId
  )

  const { messages, messageState, loadMore, markRead, optimisticSend } = useChatMessages({
    conversationId: activeConversationId,
    currentUserId: currentId,
  })

  const socket = useChatSocket({ baseURL, token, currentUserId: currentId })

  const [input, setInput] = useState('')

  // Track which conversationId we've already sent READ for so we only fire once per switch
  const markedReadForConvRef = useRef(null)

  // Fire READ when: conversation is open AND messages have loaded AND last message is from the other person
  useEffect(() => {
    if (!activeConversationId || messages.length === 0) return
    // Already sent READ for this conversation this session — skip
    if (markedReadForConvRef.current === activeConversationId) return

    const lastMsg = messages[messages.length - 1]
    if (!lastMsg?.id) return

    // Only fire if the last message was sent by the OTHER person
    if (String(lastMsg.senderId) === String(currentId)) return

    markedReadForConvRef.current = activeConversationId

    // Persist via HTTP
    markRead()

    // Notify sender in real-time via WebSocket
    if (socket?.client?.connected) {
      socket.sendStatus({
        messageId: lastMsg.id,
        conversationId: activeConversationId,
        deliveryStatus: 'READ',
      })
    }
  }, [activeConversationId, messages, currentId, markRead, socket])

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
      className={`relative isolate min-h-[calc(100vh-80px)] flex items-center justify-center p-0 md:p-4 lg:p-6 overflow-hidden ${themed(
        'bg-slate-950 text-slate-50',
        'bg-slate-100 text-slate-900'
      )}`}
    >
      <div
        className={`pointer-events-none absolute inset-0 ${themed(
          'bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.12),_transparent_55%)]',
          'bg-[radial-gradient(circle_at_top,_rgba(96,165,250,0.18),_transparent_45%)]'
        )}`}
      />
      
      <div className={`relative flex h-[calc(100vh-80px)] md:h-[calc(100vh-130px)] w-full max-w-6xl overflow-hidden border shadow-[0_20px_50px_rgba(0,0,0,0.15)] md:rounded-2xl ${themed(
        'border-white/10 bg-slate-900/40 text-slate-50',
        'border-slate-200 bg-white text-slate-900'
      )}`}>
        
        {/* Sidebar Panel */}
        <aside
          className={`${
            activeConversationId ? 'hidden lg:flex' : 'flex'
          } flex-col w-full lg:w-80 flex-shrink-0 border-r ${themed(
            'border-white/5 bg-slate-900/20',
            'border-slate-200 bg-[#f0f2f5]/20'
          )}`}
        >
          {/* Sidebar Header */}
          <div className={`p-4 border-b flex items-center justify-between ${themed('border-white/5 bg-slate-900/60', 'border-slate-200 bg-[#f0f2f5]')}`}>
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Inbox</p>
              <h2 className={`text-xl font-bold leading-tight ${themed('text-white','text-slate-900')}`}>
                Messages
              </h2>
            </div>
            <button
              onClick={loadConversations}
              className={`p-2 rounded-full transition ${themed('hover:bg-white/10 text-slate-300 hover:text-white', 'hover:bg-slate-200 text-slate-600 hover:text-slate-900')}`}
              title="Refresh Conversations"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4.5 h-4.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
              </svg>
            </button>
          </div>

          {/* Connected People Row */}
          <div className={`px-4 py-3 border-b flex flex-col ${themed('border-white/5 bg-slate-900/20', 'border-slate-100 bg-[#f9f9f9]')}`}>
            <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-slate-400">Connected</p>
            {loadingConnections ? (
              <div className="flex gap-3 mt-2 overflow-x-auto pb-1 scrollbar-none">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex flex-col items-center gap-1 min-w-[56px] animate-pulse">
                    <div className={`h-10 w-10 rounded-full ${themed('bg-slate-800', 'bg-slate-200')}`} />
                    <div className={`h-2.5 w-8 rounded ${themed('bg-slate-800', 'bg-slate-200')}`} />
                  </div>
                ))}
              </div>
            ) : connections.length === 0 ? (
              <p className={`mt-2 text-xs italic text-slate-500`}>No connected contacts</p>
            ) : (
              <div className="flex gap-3 mt-2 overflow-x-auto pb-1 scrollbar-none">
                {connections.map((conn) => (
                  <button
                    key={conn.userId}
                    onClick={() => startPrivateConversation(conn.userId)}
                    className="flex flex-col items-center gap-1 text-center min-w-[56px] group transition"
                  >
                    <div className="relative">
                      {conn.avatarUrl ? (
                        <img
                          src={conn.avatarUrl}
                          alt={conn.name}
                          className={`h-10 w-10 rounded-full object-cover border transition group-hover:scale-105 ${themed(
                            'border-white/10 group-hover:border-sky-500',
                            'border-slate-200 group-hover:border-sky-500'
                          )}`}
                        />
                      ) : (
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-full border text-xs font-bold transition group-hover:scale-105 ${themed(
                            'bg-slate-800 border-white/10 text-sky-400 group-hover:border-sky-500',
                            'bg-sky-100 border-slate-200 text-sky-600 group-hover:border-sky-500'
                          )}`}
                        >
                          {conn.name?.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <span className={`max-w-[56px] truncate text-[9px] font-medium transition group-hover:text-sky-500 ${themed('text-slate-300', 'text-slate-600')}`}>
                      {conn.name?.split(' ')[0]}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Conversations List */}
          <div className="flex-1 overflow-hidden">
            {isLoading ? (
              <div className="p-4"><ConversationListSkeleton themed={themed} /></div>
            ) : conversations.length === 0 ? (
              <div
                className={`m-4 rounded-xl border border-dashed px-4 py-6 text-center text-sm text-slate-500 ${themed(
                  'border-white/10 bg-transparent',
                  'border-slate-200 bg-white/70'
                )}`}
              >
                No conversations yet.
              </div>
            ) : (
              <ConversationList
                conversations={conversations}
                currentUserId={currentId}
                selectedId={activeConversationId}
                onSelect={selectConversation}
                themed={themed}
              />
            )}
          </div>
        </aside>

        {/* Chat Panel */}
        <section
          className={`${
            activeConversationId ? 'flex' : 'hidden lg:flex'
          } flex-1 flex-col overflow-hidden bg-[#efeae2] dark:bg-[#0b141a]`}
        >
          {activeConversation ? (
            <>
              <ChatHeader
                participant={activeParticipant}
                isConnected={isConnected}
                isTyping={false}
                themed={themed}
                headerTimestamp={headerTimestamp}
                onBack={() => selectConversation(null)}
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
