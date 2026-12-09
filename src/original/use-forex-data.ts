import { order } from '@/snapshot'
export type TimeInterval = 'year' | 'month' | 'day' | 'hour'
export const sampleTime = Date.UTC(2026, 10, 5, 18)
// Illustrative closes, expressed as offsets from the order's reference rate.
const offsets = [
  -0.008, -0.007, -0.01, -0.006, -0.004, -0.005, -0.002, -0.004, -0.003, -0.006,
  -0.001, 0.002, 0.001, 0.003, 0.002, 0.005, 0.001, 0,
]
const periods = {
  year: 365.25 * 86400000,
  month: 30.44 * 86400000,
  day: 86400000,
  hour: 3600000,
}
export function useForexData({
  buyCurrency,
  sellCurrency,
  interval,
}: {
  buyCurrency: string
  sellCurrency: string
  interval: TimeInterval
}) {
  const forward = buyCurrency === 'USD'
  const results = offsets.map((offset, i) => {
    const value = Number(order.rate) + offset
    return {
      t: sampleTime - (offsets.length - 1 - i) * periods[interval],
      c: forward ? value : 1 / value,
    }
  })
  return {
    data: { results: buyCurrency === sellCurrency ? [] : results },
    isLoading: false,
  }
}
