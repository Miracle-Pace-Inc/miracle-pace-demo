import { useTranslation } from 'react-i18next'
import { tr } from '../navigation'
import { ReturnToReview, StatementDifferenceLink } from './statement-review'
import { differences, type StatementRow } from './statement'
import { order } from '../snapshot'
import { DataTable, Details, Panel } from '../original/admin/ui'
import { Button } from '../ui/components/button'
import { accountTotals, controls, findings } from './ledger'
import { OrderEvidence } from './order-evidence'

export function OrderDetail({ difference }: { difference?: StatementRow }) {
  const { t } = useTranslation()
  return (
    <>
      <div id="order">
        <Panel title={t('business.trade') + ' #' + order.id}>
          <Details
            row={{
              tradeId: order.id,
              status: 'COMPLETED',
              accounting: 'POSTED',
              paymentMode: 'MOCK',
              primaryCurrency: order.poster.payCurrency,
              secondaryCurrency: order.poster.receiveCurrency,
            }}
          />
          <div className="mt-5 flex flex-wrap gap-3">
            <Button variant="outline" asChild>
              <a href="#quote">{t('business.quotes')}</a>
            </Button>
            <Button variant="outline" asChild>
              <a href="#funds-flows">{t('business.fundsFlows')}</a>
            </Button>
            <Button variant="outline" asChild>
              <a href="#operations">{t('business.providerOperations')}</a>
            </Button>
            <Button variant="outline" asChild>
              <a href="#accounting">{t('business.mockAccounting')}</a>
            </Button>
            <Button variant="outline" asChild>
              <a href="#journals">{t('business.journals')}</a>
            </Button>
            {differences.map((row) => (
              <StatementDifferenceLink key={row.entry.entryId} row={row} />
            ))}
          </div>
        </Panel>
      </div>
      <div id="accounting">
        <Panel title={t('business.mockAccounting')}>
          <div className="space-y-5">
            <Details row={{ tradeId: order.id, status: 'POSTED' }} />
            <h3 className="font-medium">{t('business.findings')}</h3>
            <DataTable
              rows={findings}
              columns={['severity', 'code', 'detail']}
            />
            <h3 className="font-medium">{t('business.settlement')}</h3>
            <Details
              row={{
                status: 'COMPLETED',
                fxRevenueMinor: order.spreadCadMinor,
                currency: 'CAD',
              }}
            />
            <h3 className="font-medium">{t('business.controls')}</h3>
            <DataTable
              rows={controls}
              columns={['currency', 'sourceNet', 'ledgerCash']}
            />
            <h3 className="font-medium">{t('business.accountTotals')}</h3>
            <DataTable
              rows={accountTotals}
              columns={['account', 'currency', 'debitNet']}
            />
            <h3 className="font-medium" id="journals">
              {t('business.journals')}
            </h3>
            {order.journals.map((j) => (
              <details
                id={'journal-' + j.kind}
                key={j.kind}
                open={difference?.movement.journal === j.kind || undefined}
                className="rounded-lg border p-4"
              >
                <summary className="cursor-pointer break-all text-sm">
                  {j.kind} · {order.id}
                </summary>
                <div className="mt-4 space-y-4">
                  <Details
                    row={{ kind: j.kind, tradeId: order.id, book: 'MOCK' }}
                  />
                  {difference?.movement.journal === j.kind && (
                    <div className="space-y-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
                      <p className="break-words">
                        {tr('Related payout', '关联付款')} ·{' '}
                        {difference.entry.operationKey}
                      </p>
                      <p>
                        {tr(
                          'Highlighted entries show the debit to order payable and the credit to cash control for this payout.',
                          '高亮的两行分别为这笔付款的订单应付借方和现金控制贷方。',
                        )}
                      </p>
                      <ReturnToReview row={difference} />
                    </div>
                  )}
                  <DataTable
                    highlightRow={
                      difference?.movement.journal === j.kind
                        ? (line) =>
                            line.currency === difference.movement.currency &&
                            ((line.account === 'ORDER_PAYABLE' &&
                              line.side === 'DEBIT') ||
                              (line.account === 'CASH_CONTROL' &&
                                line.side === 'CREDIT'))
                        : undefined
                    }
                    rows={j.lines}
                    columns={['account', 'currency', 'side', 'amount']}
                  />
                </div>
              </details>
            ))}
          </div>
        </Panel>
      </div>
      <OrderEvidence />
    </>
  )
}
