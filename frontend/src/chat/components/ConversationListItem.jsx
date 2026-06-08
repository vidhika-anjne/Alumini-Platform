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
      className={`group flex w-full items-center gap-3 px-4 py-3.5 text-left transition ${
        isSelected
          ? themed(
              'bg-white/10 dark:bg-slate-800',
              'bg-slate-200/80'
            )
          : themed(
              'bg-transparent hover:bg-white/5',
              'bg-transparent hover:bg-slate-100'
            )
      }`}
      onClick={() => onSelect(conversation.conversationId)}
    >
      <div className="h-11 w-11 flex-shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-sky-400 to-blue-500 text-sm font-semibold text-slate-900">
        {other.avatarUrl ? (
          <img src={other.avatarUrl} alt={other.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            {other.name?.charAt(0)?.toUpperCase() || '#'}
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-1">
          <span className={`truncate text-sm font-semibold leading-none ${themed('text-white', 'text-slate-900')}`}>
            {other.name || `Chat #${conversation.conversationId}`}
          </span>
          <span className="text-[10px] text-slate-500 font-medium whitespace-nowrap">
            {formatTime(conversation.latestMessageTime)}
          </span>
        </div>
        <div className="mt-1 flex items-center gap-1 text-xs text-slate-500">
          {conversation.latestMessage ? (
            <>
              {conversation.latestMessage.senderId === currentUserId && (
                <span className={themed('text-slate-400', 'text-slate-500')}>
                  {getStatusIcon(conversation.latestMessage.deliveryStatus)}
                </span>
              )}
              <span className="truncate flex-1">
                {conversation.latestMessage.content?.substring(0, 45)}
                {conversation.latestMessage.content?.length > 45 ? '...' : ''}
              </span>
            </>
          ) : (
            <span className="italic text-slate-400">No messages yet</span>
          )}
        </div>
      </div>
      {conversation.unreadCount > 0 && (
        <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-emerald-500 px-1 text-[10px] font-bold text-white">
          {conversation.unreadCount}
        </span>
      )}
    </button>
  )
}

export default memo(ConversationListItem)

