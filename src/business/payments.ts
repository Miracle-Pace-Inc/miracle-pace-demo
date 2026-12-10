import { order } from '../snapshot'

function movement(party: 'poster' | 'accepter', type: 'FUNDING' | 'PAYOUT') {
  const side = order[party]
  const funding = type === 'FUNDING'
  // The channel uses "buyer" for the participant who accepted the post.
  const leg = party === 'poster' ? 'poster' : 'buyer'
  return {
    party,
    type,
    operationKey:
      'trade:' +
      order.id +
      ':payment:' +
      leg +
      (funding ? '-charge' : '-payout'),
    currency: funding ? side.payCurrency : side.receiveCurrency,
    amount: funding ? side.payMinor : side.receiveMinor,
    journal: funding ? 'FUNDING_' + leg.toUpperCase() : 'SETTLEMENT',
  }
}

export const movements = [
  movement('poster', 'FUNDING'),
  movement('accepter', 'FUNDING'),
  movement('poster', 'PAYOUT'),
  movement('accepter', 'PAYOUT'),
]

export function currencyAmount(minor: number, currency: string) {
  return (
    (minor / 100).toLocaleString('en-CA', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) +
    ' ' +
    currency
  )
}
