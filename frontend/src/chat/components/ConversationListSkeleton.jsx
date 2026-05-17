export default function ConversationListSkeleton({ themed }) {
  return (
    <div className="mt-3 space-y-3">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className={`flex items-center gap-3 rounded-2xl border px-3 py-3 ${themed(
            'border-white/5 bg-white/5',
            'border-slate-200 bg-white'
          )}`}
        >
          <div className="h-12 w-12 animate-pulse rounded-2xl bg-slate-300/40" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-3/5 animate-pulse rounded bg-slate-300/40" />
            <div className="h-2 w-4/5 animate-pulse rounded bg-slate-300/30" />
          </div>
        </div>
      ))}
    </div>
  )
}
