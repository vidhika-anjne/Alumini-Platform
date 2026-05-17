export default function ChatHeader({ participant, isConnected, isTyping, themed, headerTimestamp }) {
  return (
    <header className={`flex items-center justify-between border-b px-6 py-5 ${themed('border-white/5', 'border-slate-200')}`}>
      <div className="flex items-center gap-4">
        <div className="h-12 w-12 overflow-hidden rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-500 text-lg font-semibold text-slate-950">
          {participant?.avatarUrl ? (
            <img
              src={participant.avatarUrl}
              alt={participant.name || ''}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              {participant?.name?.charAt(0)?.toUpperCase() || '#'}
            </div>
          )}
        </div>
        <div>
          <p className={`text-sm font-semibold ${themed('text-white', 'text-slate-900')}`}>
            {participant?.name || 'Chat'}
          </p>
          <p className="text-xs uppercase tracking-[0.4em] text-slate-500">
            {isConnected ? (isTyping ? 'typing...' : 'online') : 'connecting...'}
          </p>
        </div>
      </div>
      <div className="text-right text-xs text-slate-500">
        {headerTimestamp ? new Date(headerTimestamp).toLocaleString() : ''}
      </div>
    </header>
  )
}
