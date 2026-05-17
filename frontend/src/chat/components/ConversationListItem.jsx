import { memo } from 'react'
import { formatTime, getStatusIcon } from '../utils/chatFormatters'

const ConversationListItem = ({
  conversation,
  isSelected,
  currentUserId,
  onSelect,
  themed,
}) => {
  const other =
    conversation.participants?.find(
      (p) => String(p.userId) !== String(currentUserId)
    ) || {}

  return (
    <button
      className={`group flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-left transition ${
        isSelected
          ? themed(
              'border-white/20 bg-white/10 shadow-lg shadow-sky-500/20',
              'border-slate-400 bg-white shadow-lg shadow-sky-200/60'
            )
          : themed(
              'border-transparent bg-white/0 hover:border-white/10 hover:bg-white/5',
              'border-transparent bg-white/0 hover:border-slate-200 hover:bg-white/70'
            )
      }`}
      onClick={() => onSelect(conversation.conversationId)}
    >
      <div className="h-12 w-12 overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-lg font-semibold text-slate-950">
        {other.avatarUrl ? (
          <img src={other.avatarUrl} alt={other.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            {other.name?.charAt(0)?.toUpperCase() || '#'}
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <span className={`truncate text-sm font-semibold ${themed('text-white', 'text-slate-900')}`}>
            {other.name || `Chat #${conversation.conversationId}`}
          </span>
          <span className="text-xs text-slate-500">
            {formatTime(conversation.latestMessageTime)}
          </span>
        </div>
        <div className="mt-1 flex items-center gap-1 text-xs text-slate-500">
          {conversation.latestMessage ? (
            <>
              {conversation.latestMessage.senderId === currentUserId && (
                <span className={themed('text-slate-300', 'text-slate-600')}>
                  {getStatusIcon(conversation.latestMessage.deliveryStatus)}
                </span>
              )}
              <span className="truncate">
                {conversation.latestMessage.content?.substring(0, 40)}
                {conversation.latestMessage.content?.length > 40 ? '...' : ''}
              </span>
            </>
          ) : (
            <span className="italic text-slate-400">No messages yet</span>
          )}
        </div>
      </div>
      {conversation.unreadCount > 0 && (
        <span className="rounded-full bg-emerald-300/90 px-2 py-0.5 text-xs font-semibold text-emerald-950">
          {conversation.unreadCount}
        </span>
      )}
    </button>
  )
}

export default memo(ConversationListItem)
