export default function ChatComposer({ value, onChange, onSend, disabled, themed }) {
  return (
    <div className={`border-t px-4 py-4 sm:px-6 ${themed('border-white/5 bg-slate-900/40','border-sky-100 bg-sky-50/80')}`}>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div
          className={`flex flex-1 items-center rounded-2xl border px-4 py-2 focus-within:border-sky-400/60 ${themed(
            'border-white/10 bg-slate-950/40',
            'border-slate-300 bg-white'
          )}`}
        >
          <input
            className={`h-10 w-full bg-transparent text-sm placeholder:text-slate-500 focus:outline-none ${themed(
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
          className="flex items-center justify-center rounded-2xl bg-gradient-to-r from-sky-500 via-cyan-400 px-6 py-3 text-sm font-semibold text-slate-900 transition hover:brightness-110 disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-300 disabled:opacity-80"
          onClick={onSend}
          disabled={disabled || !value.trim()}
        >
          Send
        </button>
      </div>
    </div>
  )
}
