import { type TimeInterval } from '../use-forex-data'

export function sanitizeToTwoDecimals(value: string): string {
  if (value === '') return ''
  let cleaned = value.replace(/[^\d.]/g, '')
  const firstDot = cleaned.indexOf('.')
  if (firstDot !== -1) {
    cleaned =
      cleaned.slice(0, firstDot + 1) +
      cleaned.slice(firstDot + 1).replace(/\./g, '')
  }

  const match = cleaned.match(/^(\d+)(?:\.(\d{0,2}))?$/)
  if (!match) {
    const parts = cleaned.split('.')
    if (parts.length === 1) return parts[0]
    return parts[0] + '.' + parts[1].slice(0, 2)
  }

  return match[1] + (match[2] === undefined ? '' : '.' + match[2])
}

export function formatTwoDecimals(value: number): string {
  return Number.isFinite(value) ? value.toFixed(2) : ''
}

export function formatChartDate(
  timestamp: number,
  interval: TimeInterval,
): string {
  const date = new Date(timestamp)
  switch (interval) {
    case 'year':
      return date.getFullYear().toString()
    case 'month':
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    case 'day':
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    case 'hour':
      return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
    default:
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  }
}
