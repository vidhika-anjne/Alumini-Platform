import { useMemo, useRef, useEffect } from 'react'
import { AutoSizer, List, CellMeasurer, CellMeasurerCache } from 'react-virtualized'
import { formatDateDivider } from '../utils/chatFormatters'
import MessageBubble from './MessageBubble'

export default function MessageList({
  messages,
  currentUserId,
  themed,
  onLoadMore,
  hasMore,
  isLoadingMore,
}) {
  const cacheRef = useRef(
    new CellMeasurerCache({
      fixedWidth: true,
      defaultHeight: 80,
    })
  )

  const items = useMemo(() => {
    const rows = []
    let lastDate = null
    messages.forEach((msg) => {
      const dateKey = new Date(msg.createdAt || msg.sentAt).toDateString()
      if (dateKey !== lastDate) {
        rows.push({ type: 'divider', id: `divider-${dateKey}`, date: dateKey })
        lastDate = dateKey
      }
      rows.push({ type: 'message', id: String(msg.id), message: msg })
    })
    return rows
  }, [messages])

  useEffect(() => {
    cacheRef.current.clearAll()
  }, [items.length])

  const listRef = useRef(null)

  useEffect(() => {
    if (!listRef.current) return
    listRef.current.scrollToRow(items.length - 1)
  }, [items.length])

  const handleScroll = ({ scrollTop }) => {
    if (scrollTop < 120 && hasMore && !isLoadingMore) {
      onLoadMore()
    }
  }

  return (
    <AutoSizer>
      {({ height, width }) => (
        <List
          ref={listRef}
          height={height}
          width={width}
          rowCount={items.length}
          rowHeight={cacheRef.current.rowHeight}
          deferredMeasurementCache={cacheRef.current}
          onScroll={handleScroll}
          overscanRowCount={6}
          rowRenderer={({ index, key, parent, style }) => {
            const item = items[index]
            return (
              <CellMeasurer
                key={key}
                cache={cacheRef.current}
                parent={parent}
                columnIndex={0}
                rowIndex={index}
              >
                {({ registerChild }) => (
                  <div ref={registerChild} style={style} className="px-4">
                    {item.type === 'divider' ? (
                      <div className="relative my-6 flex items-center justify-center">
                        <span className={`absolute inset-x-10 h-px ${themed('bg-white/10','bg-slate-200/70')}`} />
                        <span
                          className={`relative rounded-full border px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.3em] ${themed(
                            'border-white/10 bg-slate-900/80 text-slate-300',
                            'border-slate-200 bg-white text-slate-500'
                          )}`}
                        >
                          {formatDateDivider(item.date)}
                        </span>
                      </div>
                    ) : (
                      <div
                        className={`flex w-full gap-3 ${
                          String(item.message.senderId) === String(currentUserId)
                            ? 'justify-end'
                            : 'justify-start'
                        }`}
                      >
                        <MessageBubble
                          message={item.message}
                          isMe={String(item.message.senderId) === String(currentUserId)}
                          themed={themed}
                        />
                      </div>
                    )}
                  </div>
                )}
              </CellMeasurer>
            )
          }}
        />
      )}
    </AutoSizer>
  )
}
