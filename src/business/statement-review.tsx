import { useEffect, useState } from 'react'
import { businessHref, tr } from '../navigation'
import { order } from '../snapshot'
import { Button } from '../ui/components/button'
import { Details, Panel } from '../original/admin/ui'
import {
  differences,
  statement,
  statementRows,
  type StatementRow,
} from './statement'
import statementUrl from './statement.json?url&no-inline'
import { currencyAmount } from './payments'

const money = (minor: number) => currencyAmount(minor, statement.currency)
export const reviewHref = (row: StatementRow) =>
  businessHref('statement-entry', {
    statementId: statement.statementId,
    entryId: row.entry.entryId,
  })
type Review = { note: string; at: string }
function reviewKey({ entry, movement }: StatementRow) {
  return [
    'miracle-pace-demo',
    'statement-review',
    statement.statementId,
    entry.entryId,
    entry.operationKey,
    statement.currency,
    entry.amountMinor,
    movement.amount,
  ].join('/')
}
function readReview(row: StatementRow): Review | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(reviewKey(row)) ?? 'null')
    if (
      typeof value?.note === 'string' &&
      value.note.trim() &&
      typeof value.at === 'string' &&
      Number.isFinite(Date.parse(value.at))
    )
      return value
  } catch {
    /* An unavailable or empty store has no saved review. */
  }
  return null
}
const reviewStatus = (review: Review | null) =>
  review ? tr('Reviewed', '已复核') : tr('Awaiting review', '待复核')

function StatementTable({ rows }: { rows: StatementRow[] }) {
  const [, setRevision] = useState(0)
  useEffect(() => {
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) setRevision((n) => n + 1)
    }
    window.addEventListener('pageshow', restore)
    return () => window.removeEventListener('pageshow', restore)
  }, [])
  const headers = [
    tr('Difference', '差额'),
    tr('Movement', '收付方向'),
    tr('Expected', '订单金额'),
    tr('Statement', '账单金额'),
    tr('Entry', '账单行号'),
    tr('Review', '复核状态'),
  ]
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b text-muted-foreground">
            {headers.map((h) => (
              <th key={h} className="whitespace-nowrap p-3 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.entry.entryId} className="border-b last:border-0">
              <td className="whitespace-nowrap p-3 tabular-nums">
                {row.difference !== 0 ? (
                  <a
                    href={reviewHref(row)}
                    className="font-semibold text-amber-800 underline underline-offset-4"
                  >
                    {money(row.difference)}
                  </a>
                ) : (
                  money(0)
                )}
              </td>
              <td className="whitespace-nowrap p-3">
                {row.entry.type === 'PAYOUT'
                  ? tr('Payout to accepter', '付给接单方')
                  : tr('Funding from poster', '挂单方入金')}
              </td>
              <td className="whitespace-nowrap p-3 tabular-nums">
                {money(row.movement.amount)}
              </td>
              <td className="whitespace-nowrap p-3 tabular-nums">
                {money(row.entry.amountMinor)}
              </td>
              <td className="whitespace-nowrap p-3">{row.entry.entryId}</td>
              <td className="whitespace-nowrap p-3">
                {row.difference
                  ? reviewStatus(readReview(row))
                  : tr('Matched', '已匹配')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
export function StatementList({
  exceptionsOnly = false,
}: {
  exceptionsOnly?: boolean
}) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-medium">
          {tr('Simulated CAD statement', '模拟加元账单')} ·{' '}
          {statement.statementId} · {order.id}
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {tr(
            'Differences are statement amounts minus order amounts. Select a difference to inspect the payment and its journal.',
            '差额按账单金额减订单金额计算。点击差额，可核对对应付款和原始记账凭证。',
          )}
        </p>
      </div>
      <StatementTable rows={exceptionsOnly ? differences : statementRows} />
      <div className="flex flex-wrap gap-3">
        {exceptionsOnly && (
          <Button variant="outline" asChild>
            <a href={businessHref('statements')}>
              {tr('View full statement', '查看整份账单')}
            </a>
          </Button>
        )}
        <Button variant="outline" asChild>
          <a href={statementUrl} download={statement.statementId + '.json'}>
            {tr('Download sample statement', '下载模拟账单')}
          </a>
        </Button>
      </div>
    </div>
  )
}
function ReviewForm({ row }: { row: StatementRow }) {
  const [saved, setSaved] = useState(() => readReview(row))
  const [draft, setDraft] = useState(saved?.note ?? '')
  const [error, setError] = useState(false)
  function save() {
    const note = draft.trim()
    if (!note) return
    const record = { note, at: new Date().toISOString() }
    try {
      sessionStorage.setItem(reviewKey(row), JSON.stringify(record))
      setSaved(record)
      setDraft(note)
      setError(false)
    } catch {
      setError(true)
    }
  }
  return (
    <Panel title={tr('Review conclusion', '复核结论')}>
      <div className="space-y-4">
        <p className="text-sm" role="status">
          {reviewStatus(saved)}
          {saved && (
            <>
              {' '}
              · {tr('Reviewer', '审核员')} ·{' '}
              <time dateTime={saved.at}>
                {new Date(saved.at)
                  .toISOString()
                  .replace('T', ' ')
                  .slice(0, 19)}{' '}
                UTC
              </time>
            </>
          )}
        </p>
        {saved && (
          <blockquote className="whitespace-pre-wrap break-words border-l-2 pl-3 text-sm">
            {saved.note}
          </blockquote>
        )}
        <form
          className="max-w-2xl space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            save()
          }}
        >
          <label className="block space-y-2 text-sm">
            <span>{tr('Review note', '复核说明')}</span>
            <textarea
              className="w-full resize-y rounded-md border bg-background p-3"
              rows={3}
              maxLength={1000}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={tr(
                'Record what you verified and what needs follow-up.',
                '记录核对依据和后续处理意见。',
              )}
            />
          </label>
          <p className="text-xs text-muted-foreground">
            {tr(
              'Saved in this tab. The statement difference remains visible after review.',
              '结论保存在当前标签页。完成复核后，原账单差额仍可查看。',
            )}
          </p>
          <Button
            disabled={!draft.trim() || draft.trim() === saved?.note}
            type="submit"
          >
            {tr('Save conclusion', '保存复核结论')}
          </Button>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {tr(
                'Could not save in this tab. Your text is still in the form.',
                '当前标签页无法保存，填写的内容仍在输入框中。',
              )}
            </p>
          )}
        </form>
      </div>
    </Panel>
  )
}
export function orderEvidenceHref(fragment: string, row?: StatementRow) {
  return (
    businessHref('trade', {
      tradeId: order.id,
      ...(row && {
        statementId: statement.statementId,
        entryId: row.entry.entryId,
      }),
    }) +
    '#' +
    fragment
  )
}
export function StatementEntry({ row }: { row: StatementRow }) {
  const { entry, movement, difference } = row
  return (
    <>
      <Panel
        title={
          tr('Payment discrepancy', '付款金额差异') + ' · ' + entry.tradeId
        }
      >
        <div className="space-y-5">
          <div className="grid gap-4 rounded-lg border bg-muted/30 p-4 sm:grid-cols-3">
            {[
              [tr('Order payout', '订单付款'), money(movement.amount)],
              [tr('Statement payout', '账单付款'), money(entry.amountMinor)],
              [tr('Difference', '差额'), money(difference)],
            ].map(([label, value], i) => (
              <div key={label}>
                <p className="text-xs text-muted-foreground">{label}</p>
                <p
                  className={
                    'mt-1 text-lg font-semibold tabular-nums ' +
                    (i === 2 ? 'text-amber-800' : '')
                  }
                >
                  {value}
                </p>
              </div>
            ))}
          </div>
          <Details
            row={{
              tradeId: entry.tradeId,
              operationKey: entry.operationKey,
              recipient: tr('Order accepter', '接单方'),
              statementId: statement.statementId,
              entryId: entry.entryId,
            }}
          />
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <a href={orderEvidenceHref('journal-' + movement.journal, row)}>
                {tr('View settlement journal', '查看结算凭证')}
              </a>
            </Button>
            <Button variant="outline" asChild>
              <a href={orderEvidenceHref(movement.operationKey, row)}>
                {tr('View channel operation', '查看通道操作')}
              </a>
            </Button>
            <Button variant="outline" asChild>
              <a href={businessHref('statements')}>
                {tr('View full statement', '查看整份账单')}
              </a>
            </Button>
          </div>
        </div>
      </Panel>
      <div id="review">
        <ReviewForm row={row} />
      </div>
    </>
  )
}
export function StatementDifferenceLink({ row }: { row: StatementRow }) {
  return (
    <Button variant="outline" asChild>
      <a href={reviewHref(row)}>
        {tr('Statement difference', '通道账单差额')} · {money(row.difference)}
      </a>
    </Button>
  )
}

export function ReturnToReview({ row }: { row: StatementRow }) {
  return (
    <Button asChild variant="outline">
      <a href={reviewHref(row) + '#review'}>
        {tr('Return to review conclusion', '返回填写复核结论')}
      </a>
    </Button>
  )
}
