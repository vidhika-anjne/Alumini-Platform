import { memo } from 'react'
import { formatTime, getStatusIcon } from '../utils/chatFormatters'

const MessageBubble = ({ message, isMe, themed }) => {
  return (
    <div
      className={`max-w-[75%] rounded-3xl px-4 py-3 text-sm leading-relaxed shadow-2xl ring-1 ${themed('ring-white/5', 'ring-slate-200/80')} ${
        isMe
          ? 'bg-gradient-to-br from-sky-500 to-cyan-400 text-slate-950'
          : themed('bg-white/10 text-slate-100', 'bg-white text-slate-900')
      }`}
    >
      <div className="whitespace-pre-wrap">{message.content}</div>
      <div
        className={`mt-2 flex items-center gap-2 text-xs ${
          isMe ? 'text-slate-900/70' : themed('text-slate-300/80', 'text-slate-500')
        }`}
      >
        <span>{formatTime(message.createdAt || message.sentAt)}</span>
        {isMe && <span>{getStatusIcon(message.deliveryStatus)}</span>}
      </div>
    </div>
  )
}

export default memo(MessageBubble)
