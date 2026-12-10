import { useTranslation } from 'react-i18next'
import { businessHref, language, tr, type BusinessSection } from '../navigation'
import { DataTable, Panel, type Row } from '../original/admin/ui'
import { order } from '../snapshot'
import { Button } from '../ui/components/button'
import { Input } from '../ui/components/input'
import { StatementList } from './statement-review'
import { controls, findings, trialRows, trialTotals } from './ledger'

const orderRow = {
  tradeId: order.id,
  status: 'COMPLETED',
  accounting: 'POSTED',
  paymentMode: 'MOCK',
  primaryCurrency: order.poster.payCurrency,
  secondaryCurrency: order.poster.receiveCurrency,
  amount: order.poster.payMinor,
  rate: order.rate,
}
const reportColumns = [
  'currency',
  'account',
  'openingNet',
  'debit',
  'credit',
  'closingDebit',
  'closingCredit',
]
const moneyColumns = [
  'currency',
  'funding',
  'payout',
  'sourceNet',
  'ledgerCash',
  'difference',
]

const orderLink = {
  field: 'tradeId',
  href: businessHref('trade', { tradeId: order.id }),
}
function Csv({
  name,
  rows,
  columns,
}: {
  name: 'trial-balance' | 'orders'
  rows: Row[]
  columns: string[]
}) {
  const { t } = useTranslation()
  const csv =
    [
      columns,
      ...rows.map((row) => columns.map((key) => String(row[key] ?? ''))),
    ]
      .map((row) =>
        row.map((cell) => '"' + cell.replaceAll('"', '""') + '"').join(','),
      )
      .join('\r\n') + '\r\n'
  return (
    <Button variant="outline" asChild>
      <a
        href={'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)}
        download={order.id + '-' + name + '.csv'}
      >
        {t('business.csv.' + name)}
      </a>
    </Button>
  )
}

export function Dashboard() {
  const { t } = useTranslation()
  return (
    <Panel title={t('business.section.dashboard')}>
      <div className="space-y-6">
        <div>
          <h3 className="mb-2 font-medium">
            {tr('Rate used for this order', '本单采用的汇率')}
          </h3>
          <DataTable
            rows={[
              {
                sourceCurrency: order.poster.receiveCurrency,
                targetCurrency: order.poster.payCurrency,
                referenceRate: order.rate,
                userExchangeRate: order.posterRate,
                spreadBps: order.spreadBps,
              },
            ]}
            columns={[
              'sourceCurrency',
              'targetCurrency',
              'referenceRate',
              'userExchangeRate',
              'spreadBps',
            ]}
          />
        </div>
        <div>
          <h3 className="mb-2 font-medium">{t('business.quotes')}</h3>
          <DataTable
            rows={[
              {
                ...orderRow,
                sourceAmountMinor: order.poster.payMinor,
                sourceCurrency: order.poster.payCurrency,
                targetAmountMinor: order.poster.receiveMinor,
                targetCurrency: order.poster.receiveCurrency,
                embeddedSpreadAmountMinor: order.spreadCadMinor,
              },
            ]}
            columns={[
              'tradeId',
              'status',
              'sourceAmountMinor',
              'sourceCurrency',
              'targetAmountMinor',
              'targetCurrency',
              'embeddedSpreadAmountMinor',
            ]}
            recordLink={{ ...orderLink, href: orderLink.href + '#quote' }}
          />
        </div>
      </div>
    </Panel>
  )
}

export function Trades() {
  const { t } = useTranslation()
  const query =
    new URLSearchParams(location.search).get('tradeId')?.trim() ?? ''
  return (
    <Panel title={t('business.section.trades')}>
      <form
        className="mb-4 flex max-w-md gap-3"
        method="get"
        action="./settlement.html"
      >
        <input type="hidden" name="section" value="trades" />
        {language === 'zh' && <input type="hidden" name="lang" value="zh" />}
        <Input
          type="search"
          name="tradeId"
          aria-label={t('business.field.tradeId')}
          placeholder={t('business.field.tradeId')}
          defaultValue={query}
          maxLength={80}
        />
        <Button type="submit">{t('business.find')}</Button>
      </form>
      <DataTable
        rows={!query || query.toUpperCase() === order.id ? [orderRow] : []}
        columns={Object.keys(orderRow)}
        recordLink={orderLink}
      />
      {query && (
        <Button className="mt-3" variant="link" asChild>
          <a href={businessHref('trades')}>
            {tr('Show all orders', '显示全部订单')}
          </a>
        </Button>
      )}
    </Panel>
  )
}

export function FinanceView({
  section,
}: {
  section: Extract<
    BusinessSection,
    'exceptions' | 'reports' | 'orders' | 'income' | 'mock-reconciliation'
  >
}) {
  const { t } = useTranslation()
  const orderMoney = controls.map((row) => ({ tradeId: order.id, ...row }))
  const orderColumns = ['tradeId', ...moneyColumns, 'feeRevenue']
  return (
    <Panel title={t('business.section.' + section)}>
      <div className="space-y-5">
        {section === 'exceptions' && (
          <>
            <StatementList exceptionsOnly />
            <h3 className="border-t pt-5 font-medium">
              {tr('Internal ledger checks', '订单分录核查')}
            </h3>
            <p className="text-sm text-muted-foreground">
              {tr(
                'Checks each journal for balanced debits and credits by currency, and compares the order’s net payments with ledger cash.',
                '逐张检查凭证是否按币种借贷平衡，并核对订单收付净额与账本现金。',
              )}
            </p>
            <DataTable
              rows={findings}
              columns={['severity', 'code', 'detail']}
            />
            <Button asChild variant="outline">
              <a href={businessHref('mock-reconciliation')}>
                {t('business.section.mock-reconciliation')}
              </a>
            </Button>
          </>
        )}
        {section === 'reports' && (
          <>
            <p className="text-sm text-muted-foreground">
              {tr(
                'All four journals for',
                '统计以下订单从入金到结算的四张凭证',
              )}{' '}
              {order.id} · {tr('Opening balances are zero.', '期初余额为零。')}
            </p>
            <Csv
              name="trial-balance"
              columns={reportColumns}
              rows={[
                ...trialRows,
                ...trialTotals.map((row) => ({ ...row, account: 'TOTAL' })),
              ]}
            />
            <h3 className="font-medium">{t('business.trialBalance')}</h3>
            <DataTable rows={trialRows} columns={reportColumns} />
            <h3 className="font-medium">{t('business.trialTotals')}</h3>
            <DataTable
              rows={trialTotals}
              columns={reportColumns.filter((name) => name !== 'account')}
            />
          </>
        )}
        {section === 'orders' && (
          <>
            <Csv name="orders" columns={orderColumns} rows={orderMoney} />
            <DataTable
              rows={orderMoney}
              columns={orderColumns}
              recordLink={orderLink}
            />
          </>
        )}
        {section === 'income' && (
          <>
            <p className="text-sm text-muted-foreground">
              {tr(
                'Simulated fee revenue recognized in the settlement journal.',
                '按结算凭证的费用收入科目列示，金额为模拟记账收入。',
              )}
            </p>
            <DataTable
              rows={orderMoney.filter((r) => r.feeRevenue !== 0)}
              columns={['tradeId', 'currency', 'feeRevenue']}
              recordLink={orderLink}
            />
          </>
        )}
        {section === 'mock-reconciliation' && (
          <>
            <p className="text-sm text-muted-foreground">
              {tr(
                'Compares simulated receipts and payouts for this order with its cash control account.',
                '按币种核对本单模拟入金减付款后的净额与现金控制科目余额。',
              )}
            </p>
            <DataTable
              rows={orderMoney}
              columns={['tradeId', ...moneyColumns]}
              recordLink={orderLink}
            />
            <Button variant="outline" asChild>
              <a href={businessHref('statements')}>
                {tr('Compare simulated channel statement', '核对模拟通道账单')}
              </a>
            </Button>
          </>
        )}
      </div>
    </Panel>
  )
}
