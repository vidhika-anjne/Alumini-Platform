export const formatTime = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  const now = new Date()
  const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24))

  if (diffDays === 0) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
  if (diffDays < 7) {
    return date.toLocaleDateString([], { weekday: 'short' })
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

export const formatDateDivider = (dateString) => {
  const d = new Date(dateString)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (d.toDateString() === today.toDateString()) return 'Today'
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday'

  return d.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

/**
 * Returns { icon: string, colorClass: string } for a given DeliveryStatus.
 *  SENDING  → clock glyph, grey
 *  SENT     → single ✓,    grey
 *  DELIVERED→ double ✓✓,   grey
 *  READ     → double ✓✓,   blue
 *  FAILED   → ⚠️,          red
 */
export const getStatusMeta = (status) => {
  switch (status) {
    case 'SENDING':
      return { icon: '🕐', colorClass: 'text-slate-400' }
    case 'SENT':
      return { icon: '✓', colorClass: 'text-slate-400' }
    case 'DELIVERED':
      return { icon: '✓✓', colorClass: 'text-slate-400' }
    case 'READ':
      return { icon: '✓✓', colorClass: 'text-blue-400' }
    case 'FAILED':
      return { icon: '⚠', colorClass: 'text-red-400' }
    default:
      return { icon: '', colorClass: '' }
  }
}

// Legacy alias kept for ConversationListItem (plain text, no colour needed there)
export const getStatusIcon = (status) => getStatusMeta(status).icon

