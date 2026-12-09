import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'

const order = JSON.parse(
  readFileSync(new URL('../src/order.json', import.meta.url), 'utf8'),
)
const signed = (l) => (l.side === 'DEBIT' ? l.amount : -l.amount)

test('quote, funding and payouts tie to the same two participants', () => {
  const { accepter, poster, spreadCadMinor, rate } = order
  assert.equal(accepter.payCurrency, poster.receiveCurrency)
  assert.equal(accepter.receiveCurrency, poster.payCurrency)
  assert.equal(accepter.payMinor, poster.receiveMinor)
  assert.equal(accepter.receiveMinor + spreadCadMinor, poster.payMinor)
  assert.equal(spreadCadMinor * 10_000, accepter.receiveMinor * order.spreadBps)
  assert.equal(
    accepter.payMinor * Number(rate.replace('.', '')),
    accepter.receiveMinor * 10_000,
  )
  assert.deepEqual(
    order.journals.map((j) => j.kind),
    ['FUNDING_BUYER', 'FUNDING_POSTER', 'CLEARING', 'SETTLEMENT'],
  )
  const cash = (j) =>
    j.lines
      .filter((l) => l.account === 'CASH_CONTROL')
      .map((l) => [l.currency, l.side, l.amount])
  assert.deepEqual(cash(order.journals[0]), [
    [accepter.payCurrency, 'DEBIT', accepter.payMinor],
  ])
  assert.deepEqual(cash(order.journals[1]), [
    [poster.payCurrency, 'DEBIT', poster.payMinor],
  ])
  assert.deepEqual(cash(order.journals[3]), [
    [accepter.receiveCurrency, 'CREDIT', accepter.receiveMinor],
    [poster.receiveCurrency, 'CREDIT', poster.receiveMinor],
  ])
  assert.deepEqual(
    order.journals[3].lines.filter((l) => l.account === 'FEE_REVENUE'),
    [
      {
        account: 'FEE_REVENUE',
        currency: 'CAD',
        side: 'CREDIT',
        amount: spreadCadMinor,
      },
    ],
  )
})

test('every journal balances per currency and customer liabilities close', () => {
  const totals = new Map()
  for (const journal of order.journals) {
    const balances = new Map()
    for (const line of journal.lines) {
      assert.ok(Number.isSafeInteger(line.amount) && line.amount > 0)
      assert.ok(['DEBIT', 'CREDIT'].includes(line.side))
      balances.set(
        line.currency,
        (balances.get(line.currency) ?? 0) + signed(line),
      )
      const key = line.currency + '/' + line.account
      totals.set(key, (totals.get(key) ?? 0) + signed(line))
    }
    for (const value of balances.values()) assert.equal(value, 0, journal.kind)
  }
  for (const [key, amount] of totals) {
    if (/(ORDER_FUNDING|ORDER_PAYABLE|FEE_PENDING)$/.test(key))
      assert.equal(amount, 0, key)
  }
})

test('the synthetic CAD statement balances on its own and understates only the accepter payout', () => {
  const statement = JSON.parse(
    readFileSync(
      new URL('../src/business/statement.json', import.meta.url),
      'utf8',
    ),
  )
  assert.equal(statement.synthetic, true)
  assert.equal(statement.currency, order.accepter.receiveCurrency)
  const expected = {
    FUNDING: {
      amount: order.poster.payMinor,
      operation: 'poster-charge',
      journal: 'FUNDING_POSTER',
      side: 'DEBIT',
    },
    PAYOUT: {
      amount: order.accepter.receiveMinor,
      operation: 'buyer-payout',
      journal: 'SETTLEMENT',
      side: 'CREDIT',
    },
  }
  assert.deepEqual(
    statement.entries.map((e) => e.type),
    Object.keys(expected),
  )
  const differences = []
  let closing = statement.openingMinor
  for (const entry of statement.entries) {
    const movement = expected[entry.type]
    assert.equal(entry.tradeId, order.id)
    assert.equal(
      entry.operationKey,
      'trade:' + order.id + ':payment:' + movement.operation,
    )
    const cash = order.journals
      .find((j) => j.kind === movement.journal)
      .lines.find(
        (l) =>
          l.currency === statement.currency &&
          l.account === 'CASH_CONTROL' &&
          l.side === movement.side,
      )
    assert.equal(cash.amount, movement.amount)
    differences.push(entry.amountMinor - movement.amount)
    closing += entry.type === 'FUNDING' ? entry.amountMinor : -entry.amountMinor
  }
  assert.deepEqual(differences, [0, -500])
  assert.equal(closing, statement.closingMinor)
})
