import { useTranslation } from 'react-i18next'
import type { ReactNode } from 'react'
import { Button } from '../../ui/components/button'
export type Row = Record<string, unknown>
export function Panel({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section className="relative min-h-28 rounded-xl border bg-card p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  )
}
export function useDisplay() {
  const { t, i18n } = useTranslation()
  return (value: unknown, field = ''): string => {
    if (value === null || value === undefined || value === '') return '—'
    if (typeof value === 'boolean')
      return t(value ? 'business.yes' : 'business.no')
    if (Array.isArray(value))
      return value
        .map((item) =>
          typeof item === 'string'
            ? t(`business.code.${item}`, { defaultValue: item })
            : '',
        )
        .join(', ')
    if (typeof value === 'object') return '—'
    const text = String(value)

    if (field === 'detail') {
      // Accounting findings carry the translation after their diagnostic detail.
      const bilingual = /^(.+) \/ (\p{Script=Han}.*)$/u.exec(text)
      if (bilingual) {
        if (i18n.language === 'en_ZH') return text
        if (i18n.language !== 'zh_CN') return bilingual[1]
        const contextEnd = bilingual[1].lastIndexOf(' / ')
        return contextEnd < 0
          ? bilingual[2]
          : `${bilingual[1].slice(0, contextEnd)} / ${bilingual[2]}`
      }
    }

    if (
      /Date$|At$|^created$|^from$|^until$|^issuedAt$/.test(field) &&
      /^\d{4}-\d{2}-\d{2}T/.test(text)
    ) {
      const date = new Date(text)
      if (!Number.isNaN(date.getTime()))
        return (
          date.toLocaleString(
            i18n.language === 'en_ZH'
              ? 'en-CA'
              : i18n.language.replace('_', '-'),
            {
              timeZone: 'UTC',
            },
          ) + ' UTC'
        )
    }

    return /status|^accounting$|^recovery$|^outcome$|^disposition$|^side$|^account$|^type$|^kind$|^flowType$|^operationType$/i.test(
      field,
    )
      ? t(`business.code.${text}`, { defaultValue: text })
      : text
  }
}

export function DataTable<R extends Row>({
  rows = [],
  columns,
  action,
  recordLink,
  highlightRow,
  rowId,
}: {
  rows?: R[]
  columns: readonly string[]
  action?: (row: R) => ReactNode
  highlightRow?: (row: R) => boolean
  rowId?: (row: R) => string
  recordLink?: { field: string; href: string }
}) {
  const { t } = useTranslation()
  const display = useDisplay()
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b text-muted-foreground">
            {columns.map((field) => (
              <th className="whitespace-nowrap p-3 font-medium" key={field}>
                {t(`business.field.${field}`, { defaultValue: field })}
              </th>
            ))}
            {(action || recordLink) && (
              <th className="p-3">{t('business.actions')}</th>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr
              id={rowId?.(row)}
              tabIndex={rowId ? -1 : undefined}
              className={
                'border-b align-top last:border-0' +
                (rowId
                  ? ' focus:outline-2 focus:-outline-offset-2 focus:outline-(--mp-brand)'
                  : '') +
                (highlightRow?.(row) ? ' bg-amber-50 font-medium' : '')
              }
              key={`${String(row.id ?? row.key ?? 'row')}:${index}`}
            >
              {columns.map((field) => (
                <td
                  className="max-w-sm break-words p-3 tabular-nums"
                  key={field}
                >
                  {recordLink?.field === field ? (
                    <a
                      className="whitespace-nowrap underline-offset-4 hover:underline max-md:underline"
                      href={recordLink.href}
                    >
                      {display(row[field], field)}
                    </a>
                  ) : (
                    <span
                      className={
                        field === 'status' ? 'whitespace-nowrap' : undefined
                      }
                    >
                      {display(row[field], field)}
                    </span>
                  )}
                </td>
              ))}
              {(action || recordLink) && (
                <td className="p-3">
                  {action ? (
                    action(row)
                  ) : (
                    <Button variant="link" asChild>
                      <a href={recordLink!.href}>{t('business.view')}</a>
                    </Button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && (
        <p className="py-6 text-center text-muted-foreground">
          {t('business.empty')}
        </p>
      )}
    </div>
  )
}

export function Details({ row }: { row?: Row | null }) {
  const { t } = useTranslation()
  const display = useDisplay()
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">
      {Object.entries(row ?? {})
        .filter(([, value]) => !value || typeof value !== 'object')
        .map(([field, value]) => (
          <div key={field}>
            <dt className="text-xs text-muted-foreground">
              {t(`business.field.${field}`, { defaultValue: field })}
            </dt>
            <dd className="break-all text-sm tabular-nums">
              {display(value, field)}
            </dd>
          </div>
        ))}
    </dl>
  )
}
