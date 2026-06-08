import { memo } from 'react'
import { formatTime, getStatusMeta } from '../utils/chatFormatters'

const MessageBubble = ({ message, isMe, themed }) => {
  const statusMeta = isMe ? getStatusMeta(message.deliveryStatus) : null

  return (
    <div
      className={`max-w-[70%] px-3.5 py-1.5 text-[14px] leading-relaxed shadow-sm transition-all duration-200 ${
        isMe
          ? `rounded-2xl rounded-tr-none ${themed(
              'bg-[#005c4b] text-slate-100 border border-[#026c59]',
              'bg-[#d9fdd3] text-slate-800 border border-[#c1ebd0]'
            )}`
          : `rounded-2xl rounded-tl-none ${themed(
              'bg-[#202c33] text-slate-100 border border-[#2d3a43]',
              'bg-white text-slate-800 border border-slate-200/60'
            )}`
      }`}
    >
      <div className="whitespace-pre-wrap break-words">{message.content}</div>
      {isMe && statusMeta && (
        <div className="mt-1 flex items-center justify-end gap-1.5 text-[10px] select-none">
          <span className="text-slate-400/70">{formatTime(message.createdAt || message.sentAt)}</span>
          <span className={`font-bold tracking-tighter ${statusMeta.colorClass}`}>
            {statusMeta.icon}
          </span>
        </div>
      )}
      {!isMe && (
        <div className="mt-1 text-[10px] select-none text-right text-slate-400/70">
          {formatTime(message.createdAt || message.sentAt)}
        </div>
      )}
    </div>
  )
}

export default memo(MessageBubble)

