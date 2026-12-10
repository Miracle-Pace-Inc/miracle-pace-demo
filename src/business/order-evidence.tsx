import { useTranslation } from 'react-i18next'
import { useSyncExternalStore } from 'react'
import { tr } from '../navigation'
import { DataTable, Details, Panel } from '../original/admin/ui'
import { order } from '../snapshot'
import { currencyAmount, movements } from './payments'
import { statementRows } from './statement'
import { orderEvidenceHref, reviewHref } from './statement-review'

const linkClass = 'text-sm font-medium underline underline-offset-4'
const wideScreen = window.matchMedia('(min-width: 64rem)')
function subscribeLayout(refresh: () => void) {
  wideScreen.addEventListener('change', refresh)
  return () => wideScreen.removeEventListener('change', refresh)
}
const partyName = (party: 'poster' | 'accepter') =>
  party === 'poster' ? tr('Poster', '挂单方') : tr('Accepter', '接单方')

export function OrderEvidence() {
  const { t } = useTranslation()
  const showTable = useSyncExternalStore(
    subscribeLayout,
    () => wideScreen.matches,
  )
  const quotes = (['poster', 'accepter'] as const).map((party) => {
    const side = order[party]
    return {
      party: partyName(party),
      payAmount: currencyAmount(side.payMinor, side.payCurrency),
      receiveAmount: currencyAmount(side.receiveMinor, side.receiveCurrency),
      cadPerUsd: party === 'poster' ? order.posterRate : order.rate,
    }
  })
  const operations = movements.map((movement) => {
    const statementRow = statementRows.find(
      (row) => row.entry.operationKey === movement.operationKey,
    )
    return {
      party: partyName(movement.party),
      type: movement.type,
      cashAmount: currencyAmount(movement.amount, movement.currency),
      operationKey: movement.operationKey,
      journal: movement.journal,
      statementAmount:
        statementRow &&
        currencyAmount(statementRow.entry.amountMinor, movement.currency),
      difference:
        statementRow &&
        currencyAmount(statementRow.difference, movement.currency),
      exception: statementRow?.difference ? statementRow : undefined,
    }
  })
  function actions(row: (typeof operations)[number]) {
    return (
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <a
          className={linkClass}
          href={orderEvidenceHref('journal-' + row.journal, row.exception)}
        >
          {tr('View journal', '查看凭证')}
        </a>
        {row.exception && (
          <a
            className={
              linkClass +
              ' max-lg:order-first max-lg:rounded-md max-lg:bg-amber-900 max-lg:px-3 max-lg:py-2.5 max-lg:text-white max-lg:no-underline'
            }
            href={reviewHref(row.exception)}
          >
            {tr('Review difference', '复核差额')} · {row.difference}
          </a>
        )}
      </div>
    )
  }
  return (
    <>
      <div id="quote">
        <Panel title={t('business.quotes')}>
          <div className="space-y-4">
            <Details
              row={{
                tradeId: order.id,
                referenceRate: order.rate + ' CAD/USD',
                spreadBps: order.spreadBps,
                embeddedSpreadAmountMinor: currencyAmount(
                  order.spreadCadMinor,
                  order.poster.payCurrency,
                ),
              }}
            />
            <DataTable
              rows={quotes}
              columns={['party', 'payAmount', 'receiveAmount', 'cadPerUsd']}
            />
            <a href="#funds-flows" className={linkClass}>
              {t('business.fundsFlows')}
            </a>
          </div>
        </Panel>
      </div>
      <div id="funds-flows">
        <Panel title={t('business.fundsFlows')}>
          <DataTable
            rows={operations}
            columns={['party', 'type', 'cashAmount']}
            action={(row) => (
              <a className={linkClass} href={'#' + row.operationKey}>
                {tr('View channel operation', '查看通道操作')}
              </a>
            )}
          />
        </Panel>
      </div>
      <div id="operations">
        <Panel title={t('business.providerOperations')}>
          {showTable ? (
            <DataTable
              rows={operations}
              rowId={(row) => row.operationKey}
              columns={[
                'operationKey',
                'party',
                'type',
                'cashAmount',
                'statementAmount',
                'difference',
              ]}
              highlightRow={(row) => Boolean(row.exception)}
              action={actions}
            />
          ) : (
            <div className="space-y-3">
              {[...operations]
                .sort(
                  (a, b) =>
                    Number(Boolean(b.exception)) - Number(Boolean(a.exception)),
                )
                .map((row) => (
                  <article
                    key={row.operationKey}
                    id={row.operationKey}
                    tabIndex={-1}
                    className={
                      'rounded-lg border p-4 focus-visible:outline-2 focus-visible:outline-(--mp-brand) ' +
                      (row.exception
                        ? 'border-amber-300 bg-amber-50'
                        : 'border-border')
                    }
                  >
                    <h3 className="font-medium">
                      {row.type === 'PAYOUT'
                        ? tr('Payout to ', '付款给') + row.party
                        : tr('Funding from ', '入金来自') + row.party}
                    </h3>
                    <dl className="my-3 grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <dt className="text-xs text-muted-foreground">
                          {t('business.field.cashAmount')}
                        </dt>
                        <dd className="mt-1 font-medium tabular-nums">
                          {row.cashAmount}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">
                          {t('business.field.statementAmount')}
                        </dt>
                        <dd className="mt-1 font-medium tabular-nums">
                          {row.statementAmount ?? '—'}
                        </dd>
                      </div>
                    </dl>
                    {row.difference && !row.exception && (
                      <p className="mb-2 text-xs text-muted-foreground">
                        {t('business.field.difference')} · {row.difference}
                      </p>
                    )}
                    {actions(row)}
                    <details className="mt-3 border-t pt-2 text-xs text-muted-foreground">
                      <summary className="cursor-pointer">
                        {t('business.field.operationKey')}
                      </summary>
                      <p className="mt-2 break-all">{row.operationKey}</p>
                    </details>
                  </article>
                ))}
            </div>
          )}
          <p className="mt-3 text-sm text-muted-foreground">
            {tr(
              'The CAD statement covers the two CAD operations. Dashes mark payments outside its currency.',
              '本份加元账单涵盖两笔 CAD 收付。美元操作的账单金额与差额以横线表示。',
            )}
          </p>
        </Panel>
      </div>
    </>
  )
}
