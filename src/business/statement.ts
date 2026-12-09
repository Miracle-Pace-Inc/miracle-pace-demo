import { order } from '../snapshot'
import statement from './statement.json'
export { statement }

// The statement declares its own amounts. The order supplies the expected cash movements.
const movements = [
  {
    operationKey: 'trade:' + order.id + ':payment:poster-charge',
    type: 'FUNDING',
    currency: order.poster.payCurrency,
    amount: order.poster.payMinor,
    journal: 'FUNDING_POSTER',
  },
  {
    operationKey: 'trade:' + order.id + ':payment:buyer-payout',
    type: 'PAYOUT',
    currency: order.accepter.receiveCurrency,
    amount: order.accepter.receiveMinor,
    journal: 'SETTLEMENT',
  },
]
export const statementRows = statement.entries.map((entry) => {
  const movement = movements.find(
    (m) =>
      entry.tradeId === order.id &&
      m.currency === statement.currency &&
      m.type === entry.type &&
      m.operationKey === entry.operationKey,
  )
  if (!movement)
    throw new Error('Unknown operation in sample statement: ' + entry.entryId)
  return { entry, movement, difference: entry.amountMinor - movement.amount }
})
export type StatementRow = (typeof statementRows)[number]
export const differences = statementRows.filter((row) => row.difference !== 0)
