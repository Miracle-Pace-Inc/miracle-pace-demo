import { Card, CardContent } from '@/ui/components/card'
import { ArrowRight, CreditCard, Landmark, ReceiptText } from 'lucide-react'

import { formatDecimal } from '@/utils/money'

import { type BuySellFormState } from './types'

interface BuySellSummaryProps {
  formState: BuySellFormState
  buyAmount: string
  sellAmount: string
  exchangeRate: string
  fee: string
  spreadAmount: string
  chargedPayoutFee?: string
  deductedFees?: string
  total: string
  selectedCardLabel: string
  selectedAccountLabel: string
  isRateLoading: boolean
  isRateUnavailable: boolean
  t: (key: string, options?: Record<string, string | number>) => string
}

interface ReceiptRowProps {
  label: string
  value: string
  emphasized?: boolean
}

function ReceiptRow({ label, value, emphasized = false }: ReceiptRowProps) {
  return (
    <div className="flex items-start justify-between gap-6 py-2.5">
      <span className="text-sm text-(--mp-text-body)">{label}</span>
      <span
        className={`text-right font-mono text-sm tabular-nums ${
          emphasized
            ? 'font-semibold text-(--mp-text-heading)'
            : 'text-(--mp-text-heading)'
        }`}
      >
        {value}
      </span>
    </div>
  )
}

export function BuySellSummary({
  formState,
  buyAmount,
  sellAmount,
  exchangeRate,
  fee,
  spreadAmount,
  chargedPayoutFee,
  deductedFees,
  total,
  selectedCardLabel,
  selectedAccountLabel,
  isRateLoading,
  isRateUnavailable,
  t,
}: BuySellSummaryProps) {
  const hasExchange = Boolean(
    sellAmount && buyAmount && exchangeRate && formState.buyCurrency,
  )
  const rateValue = hasExchange
    ? t('exchange.rate.quote.label', {
        buyCurrency: formState.buyCurrency,
        rate: formatDecimal(exchangeRate, 4),
        sellCurrency: formState.sellCurrency,
      })
    : isRateLoading
      ? t('exchange.rate.loading.label')
      : isRateUnavailable
        ? t('exchange.rate.unavailable.label')
        : '-'

  return (
    <Card className="overflow-hidden rounded-lg border border-(--mp-border) shadow-sm">
      <CardContent className="p-0">
        <div className="flex items-center justify-between border-b border-(--mp-border) bg-(--mp-brand)/5 px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="inline-flex size-9 items-center justify-center rounded-md bg-(--mp-brand) text-white">
              <ReceiptText className="size-4" />
            </span>
            <div>
              <h4 className="text-lg font-semibold text-(--mp-text-heading)">
                {t('your.post.summary.label')}
              </h4>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-(--mp-text-body)">
                <span>{formState.sellCurrency}</span>
                <ArrowRight className="size-3" />
                <span>{formState.buyCurrency}</span>
              </p>
            </div>
          </div>
          <span className="font-mono text-xs text-(--mp-text-muted)">
            {t('receipt.label')}
          </span>
        </div>

        <div className="p-6">
          <p className="text-sm leading-6 text-(--mp-text-body)">
            {t('buy.sell.summary.label', {
              sellAmount: sellAmount ? formatDecimal(sellAmount) : '-',
              sellCurrency: formState.sellCurrency
                ? t(`${formState.sellCurrency}.currency.label`)
                : '',
              buyAmount: buyAmount ? formatDecimal(buyAmount) : '-',
              buyCurrency: formState.buyCurrency
                ? t(`${formState.buyCurrency}.currency.label`)
                : '',
            })}
          </p>

          <div className="mt-5 border-y border-dashed border-(--mp-border) py-2">
            <ReceiptRow
              label={t('receipt.you.pay.label')}
              value={
                sellAmount
                  ? `${formatDecimal(sellAmount)} ${formState.sellCurrency}`
                  : '-'
              }
              emphasized
            />
            <ReceiptRow label={t('exchange.rate.label')} value={rateValue} />
          </div>

          <div className="mt-4 space-y-1">
            <div className="flex items-start gap-3 py-2.5">
              <CreditCard className="mt-0.5 size-4 shrink-0 text-(--mp-brand)" />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-(--mp-text-body)">
                  {t('receipt.payment.card.label')}
                </p>
                <p className="mt-0.5 truncate text-sm font-medium text-(--mp-text-heading)">
                  {selectedCardLabel}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 py-2.5">
              <Landmark className="mt-0.5 size-4 shrink-0 text-(--mp-brand)" />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-(--mp-text-body)">
                  {t('receipt.deposit.account.label')}
                </p>
                <p className="mt-0.5 truncate text-sm font-medium text-(--mp-text-heading)">
                  {selectedAccountLabel}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 border-t border-dashed border-(--mp-border) pt-3">
            <ReceiptRow
              label={t('receipt.subtotal.label')}
              value={`${formatDecimal(formState.sellAmount)} ${formState.sellCurrency}`}
            />
            <ReceiptRow
              label={t('receipt.spread.label')}
              value={`${spreadAmount} ${formState.sellCurrency}`}
            />
            <ReceiptRow
              label={t('pricing.stripe.fee')}
              value={
                fee ? `${formatDecimal(fee)} ${formState.sellCurrency}` : '-'
              }
            />
            {chargedPayoutFee && Number(chargedPayoutFee) > 0 && (
              <ReceiptRow
                label={t('pricing.payout.charged.fee')}
                value={`${formatDecimal(chargedPayoutFee)} ${formState.sellCurrency}`}
              />
            )}
            {deductedFees && Number(deductedFees) > 0 && (
              <ReceiptRow
                label={t('pricing.clearing.deducted.fee')}
                value={`${formatDecimal(deductedFees)} ${formState.buyCurrency}`}
              />
            )}
          </div>

          <div className="mt-2 flex items-center justify-between border-t-2 border-(--mp-text-heading) pt-4">
            <span className="text-base font-semibold text-(--mp-text-heading)">
              {t('receipt.total.due.label')}
            </span>
            <span className="font-mono text-xl font-bold tabular-nums text-(--mp-text-heading)">
              {total
                ? `${formatDecimal(total)} ${formState.sellCurrency}`
                : '-'}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
