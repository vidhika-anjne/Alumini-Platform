export default function ChatHeader({ participant, isConnected, isTyping, themed, headerTimestamp, onBack }) {
  return (
    <header className={`flex h-16 items-center justify-between border-b px-4 py-3 ${themed('border-white/5 bg-slate-900/60', 'border-slate-200 bg-[#f0f2f5]')}`}>
      <div className="flex items-center gap-3">
        {onBack && (
          <button
            onClick={onBack}
            className={`lg:hidden p-1.5 rounded-full transition ${themed('hover:bg-white/10 text-slate-300 hover:text-white', 'hover:bg-slate-200 text-slate-600 hover:text-slate-900')}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
          </button>
        )}
        <div className="h-10 w-10 overflow-hidden rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 text-base font-semibold text-slate-950">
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
          <p className={`text-sm font-semibold leading-tight ${themed('text-white', 'text-slate-900')}`}>
            {participant?.name || 'Chat'}
          </p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className={`h-2 w-2 rounded-full ${isConnected ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            <p className="text-[10px] font-medium tracking-wider text-slate-500 uppercase">
              {isConnected ? (isTyping ? 'typing...' : 'online') : 'connecting...'}
            </p>
          </div>
        </div>
      </div>
      <div className="text-right text-xs text-slate-500 hidden sm:block">
        {headerTimestamp ? new Date(headerTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
      </div>
    </header>
  )
}

