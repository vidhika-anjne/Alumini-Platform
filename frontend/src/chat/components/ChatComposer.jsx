export default function ChatComposer({ value, onChange, onSend, disabled, themed }) {
  return (
    <div className={`border-t px-4 py-3 sm:px-6 ${themed('border-white/5 bg-slate-900/80','border-slate-200 bg-[#f0f2f5]')}`}>
      <div className="flex items-center gap-3">
        <div
          className={`flex flex-1 items-center rounded-full border px-4 py-1.5 focus-within:ring-1 focus-within:ring-sky-500/50 ${themed(
            'border-white/10 bg-slate-950/40 focus-within:border-sky-500/50',
            'border-slate-300 bg-white focus-within:border-slate-400'
          )}`}
        >
          <input
            className={`h-9 w-full bg-transparent text-sm placeholder:text-slate-400 focus:outline-none ${themed(
              'text-slate-100',
              'text-slate-900'
            )}`}
            value={value}
            onChange={onChange}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                onSend()
              }
            }}
            placeholder="Type a message..."
            disabled={disabled}
          />
        </div>
        <button
          className={`flex h-10 w-10 items-center justify-center rounded-full text-white transition-all duration-200 ${
            disabled || !value.trim()
              ? themed('bg-slate-800 text-slate-500 cursor-not-allowed', 'bg-slate-300 text-slate-400 cursor-not-allowed')
              : 'bg-emerald-500 hover:bg-emerald-600 hover:scale-105 active:scale-95 shadow-md shadow-emerald-500/10'
          }`}
          onClick={onSend}
          disabled={disabled || !value.trim()}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 transform rotate-45 -translate-x-0.5 -translate-y-0.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
          </svg>
        </button>
      </div>
    </div>
  )
}

