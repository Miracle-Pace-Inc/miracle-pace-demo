import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { businessHref, tr } from '../navigation'
import { DataTable, Details, Panel } from '../original/admin/ui'
import { Button } from '../ui/components/button'
import { Input } from '../ui/components/input'

export const caseId = 'KYC-DEMO-01'
const storageKey = 'miracle-pace-demo:review:' + caseId
const submittedDate = '2026-11-05T18:00:00.000Z'
const email = 'applicant@example.test'
type Action = 'approve' | 'reject'
type Review = { action: Action; reason: string; at: string }
function readReview(): Review | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null')
    if (
      (saved?.action === 'approve' || saved?.action === 'reject') &&
      typeof saved.reason === 'string' &&
      typeof saved.at === 'string' &&
      Number.isFinite(Date.parse(saved.at))
    )
      return saved
  } catch {
    /* A new tab starts with the submitted sample. */
  }
  return null
}
function Decision({
  onConfirm,
}: {
  onConfirm: (action: Action, reason: string) => void
}) {
  const { t } = useTranslation()
  const [pending, setPending] = useState<{
    action: Action
    reason: string
  } | null>(null)
  return (
    <div className="space-y-5">
      {(['approve', 'reject'] as const).map((action) => (
        <form
          key={action}
          className="max-w-xl space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            const reason = String(
              new FormData(e.currentTarget).get('reasonCode') ?? '',
            ).trim()
            if (reason && !pending) setPending({ action, reason })
          }}
        >
          <div className="flex items-end gap-3">
            <label className="grow space-y-1 text-sm">
              {t('business.reason.' + action)}
              <Input
                required
                pattern=".*\S.*"
                maxLength={80}
                name="reasonCode"
                disabled={!!pending}
              />
            </label>
            {pending?.action !== action && (
              <Button
                type="submit"
                variant={action === 'reject' ? 'destructive' : 'default'}
                disabled={!!pending}
              >
                {t('business.' + action)}
              </Button>
            )}
          </div>
          {pending?.action === action && (
            <div
              className="space-y-3 rounded-lg border p-4"
              role="group"
              aria-label={t('business.confirm.' + action)}
            >
              <p>{t('business.confirm.' + action)}</p>
              <p className="break-words text-sm">{pending.reason}</p>
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant={action === 'reject' ? 'destructive' : 'default'}
                  onClick={() => onConfirm(action, pending.reason)}
                >
                  {t('business.confirm')}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setPending(null)}
                >
                  {t('business.cancel')}
                </Button>
              </div>
            </div>
          )}
        </form>
      ))}
    </div>
  )
}

export function KycReview({ detail }: { detail: boolean }) {
  const { t } = useTranslation()
  const [review, setReview] = useState(readReview)
  const [preview, setPreview] = useState(false)
  const [error, setError] = useState(false)
  useEffect(() => {
    const refresh = () => setReview(readReview())
    window.addEventListener('pageshow', refresh)
    return () => window.removeEventListener('pageshow', refresh)
  }, [])
  function save(next: Review | null) {
    try {
      if (next) sessionStorage.setItem(storageKey, JSON.stringify(next))
      else sessionStorage.removeItem(storageKey)
      setReview(next)
      setError(false)
    } catch {
      setError(true)
    }
  }
  const status = review
    ? review.action === 'approve'
      ? 'VERIFIED'
      : 'REJECTED'
    : 'PENDING_REVIEW'
  const caseRow = {
    caseId,
    email,
    status,
    documentType: tr('Sample ID card', '样例证件卡'),
    submittedDate,
  }
  const caseLink = {
    field: 'caseId',
    href: businessHref('kyc-detail', { caseId }),
  }
  if (!detail)
    return (
      <Panel title={t('business.section.kyc')}>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {tr(
              'This fictional application is independent of the completed FX order. Review decisions stay in this browser tab.',
              '这份虚构申请独立于已成交的换汇订单。审核决定仅保存在当前浏览器标签页。',
            )}
          </p>
          <h3 className="font-medium">{t('business.code.PENDING_REVIEW')}</h3>
          <DataTable
            rows={review ? [] : [caseRow]}
            columns={Object.keys(caseRow)}
            recordLink={caseLink}
          />
          {review && (
            <>
              <h3 className="font-medium">
                {tr('Reviewed applications', '已审核申请')}
              </h3>
              <DataTable
                rows={[caseRow]}
                columns={Object.keys(caseRow)}
                recordLink={caseLink}
              />
            </>
          )}
        </div>
      </Panel>
    )
  return (
    <>
      <Panel title={t('business.kycDetail') + ' #' + caseId}>
        <Button className="mb-5" variant="outline" asChild>
          <a href={businessHref('kyc')}>{t('business.backKyc')}</a>
        </Button>
        <Details row={caseRow} />
      </Panel>
      <Panel title={t('business.documents')}>
        <DataTable
          rows={[
            {
              id: 'DOC-DEMO-01',
              side: 'FRONT',
              documentType: caseRow.documentType,
            },
          ]}
          columns={['id', 'side', 'documentType']}
          action={() => (
            <Button
              variant="outline"
              aria-expanded={preview}
              aria-controls="sample-preview"
              onClick={() => setPreview(!preview)}
            >
              {t('business.preview')}
            </Button>
          )}
        />
        {preview && (
          <figure
            id="sample-preview"
            className="mt-5 max-w-md space-y-3 rounded-lg border bg-muted/40 p-5"
          >
            <figcaption className="font-medium">
              {tr('Fictional document preview', '虚构证件示意')}
            </figcaption>
            <div className="space-y-1 border-l-2 pl-4 text-sm">
              <p>{tr('Name on sample', '样例姓名')} · Morgan Sample</p>
              <p>
                {tr('Application', '申请编号')} · {caseId}
              </p>
            </div>
          </figure>
        )}
      </Panel>
      {!review && (
        <Panel title={t('business.manualDecision')}>
          <Decision
            onConfirm={(action, reason) =>
              save({ action, reason, at: new Date().toISOString() })
            }
          />
        </Panel>
      )}
      {error && (
        <p role="alert">
          {tr(
            'Allow session storage in this tab to save or reset the review.',
            '请允许当前标签页访问会话存储，以保存或重置审核。',
          )}
        </p>
      )}
      <Panel title={t('business.auditTrail')}>
        <DataTable
          rows={[
            {
              fromStatus: '',
              toStatus: 'PENDING_REVIEW',
              actorType: tr('Sample applicant', '样例申请人'),
              reasonCode: '',
              createdDate: submittedDate,
            },
            ...(review
              ? [
                  {
                    fromStatus: 'PENDING_REVIEW',
                    toStatus: status,
                    actorType: tr('Reviewer', '审核员'),
                    reasonCode: review.reason,
                    createdDate: review.at,
                  },
                ]
              : []),
          ]}
          columns={[
            'fromStatus',
            'toStatus',
            'actorType',
            'reasonCode',
            'createdDate',
          ]}
        />
        {review && (
          <Button className="mt-4" variant="outline" onClick={() => save(null)}>
            {tr('Reset review sample', '重置审核样例')}
          </Button>
        )}
      </Panel>
    </>
  )
}
