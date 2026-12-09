import { order } from '../snapshot'

const lines = order.journals.flatMap((j) => j.lines)
const parties = [order.poster, order.accepter]
const currencies = [
  ...new Set([
    ...lines.map((l) => l.currency),
    ...parties.flatMap((p) => [p.payCurrency, p.receiveCurrency]),
  ]),
].sort()
const accounts = [...new Set(lines.map((l) => l.account))].sort()

export const trialRows = currencies.flatMap((currency) =>
  accounts.flatMap((account) => {
    const entries = lines.filter(
      (line) => line.account === account && line.currency === currency,
    )
    if (!entries.length) return []
    const total = (side: string) =>
      entries.reduce(
        (sum, line) => sum + (line.side === side ? line.amount : 0),
        0,
      )
    const debit = total('DEBIT')
    const credit = total('CREDIT')
    return [
      {
        currency,
        account,
        openingNet: 0,
        debit,
        credit,
        closingDebit: Math.max(0, debit - credit),
        closingCredit: Math.max(0, credit - debit),
      },
    ]
  }),
)
export const accountTotals = trialRows.map(
  ({ account, currency, debit, credit }) => ({
    account,
    currency,
    debitNet: debit - credit,
  }),
)
export const trialTotals = currencies.map((currency) =>
  trialRows
    .filter((r) => r.currency === currency)
    .reduce(
      (acc, r) => ({
        currency,
        openingNet: 0,
        debit: acc.debit + r.debit,
        credit: acc.credit + r.credit,
        closingDebit: acc.closingDebit + r.closingDebit,
        closingCredit: acc.closingCredit + r.closingCredit,
      }),
      {
        currency,
        openingNet: 0,
        debit: 0,
        credit: 0,
        closingDebit: 0,
        closingCredit: 0,
      },
    ),
)
export const controls = currencies.map((currency) => {
  const funding = parties.reduce(
    (sum, p) => sum + (p.payCurrency === currency ? p.payMinor : 0),
    0,
  )
  const payout = parties.reduce(
    (sum, p) => sum + (p.receiveCurrency === currency ? p.receiveMinor : 0),
    0,
  )
  const net = (account: string) =>
    accountTotals.find((r) => r.currency === currency && r.account === account)
      ?.debitNet ?? 0
  const sourceNet = funding - payout
  const ledgerCash = net('CASH_CONTROL')
  return {
    currency,
    funding,
    payout,
    sourceNet,
    ledgerCash,
    difference: sourceNet - ledgerCash,
    feeRevenue: -net('FEE_REVENUE') || 0,
  }
})
export const findings = [
  ...controls
    .filter((r) => r.difference !== 0)
    .map((r) => ({
      severity: 'ERROR',
      code: 'CASH_MISMATCH',
      detail: r.currency,
    })),
  ...order.journals.flatMap((j) =>
    currencies
      .filter(
        (currency) =>
          j.lines.reduce(
            (sum, l) =>
              l.currency !== currency
                ? sum
                : sum + (l.side === 'DEBIT' ? l.amount : -l.amount),
            0,
          ) !== 0,
      )
      .map((currency) => ({
        severity: 'ERROR',
        code: 'UNBALANCED_JOURNAL',
        detail: j.kind + ' / ' + currency,
      })),
  ),
]
