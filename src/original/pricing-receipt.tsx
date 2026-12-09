import type { TradePricing, TradePricingSide } from '@/snapshot'
import { useTranslation } from 'react-i18next'

import { formatDecimal, minorUnitToDecimalString } from '@/utils/money'

export function PricingReceipt({
  pricing,
  side,
}: {
  pricing: TradePricing
  side: TradePricingSide
}) {
  const { t } = useTranslation()
  const sellerPaysFees = pricing.model === 'BUYER_FX_SELLER_FEES_V3'
  const buyerPaysSpread = sellerPaysFees || pricing.model === 'BUYER_SPREAD_V2'
  const allocation = sellerPaysFees ? side.feeAllocation : null
  const money = (amount: number, currency: string) =>
    `${minorUnitToDecimalString(amount)} ${currency}`
  return (
    <div className="space-y-3 rounded-md border border-(--mp-border-light) p-4 text-sm text-(--mp-text-body)">
      <p>
        {t(
          sellerPaysFees
            ? 'pricing.seller.clearing.included'
            : buyerPaysSpread
              ? 'pricing.buyer.spread.included'
              : 'pricing.spread.included',
          {
            percent: formatDecimal(
              String(pricing.spreadBps / (buyerPaysSpread ? 100 : 200)),
              2,
            ),
          },
        )}
      </p>
      <dl className="grid grid-cols-2 gap-2">
        <dt>{t('pricing.exchange.amount')}</dt>
        <dd className="text-right">
          {money(side.exchangeAmount, side.payCurrency)}
        </dd>
        <dt>{t('pricing.stripe.fee')}</dt>
        <dd className="text-right">
          {money(
            allocation
              ? allocation.chargedProcessingFee
              : side.stripeFeeEstimate,
            side.payCurrency,
          )}
        </dd>
        {(allocation ? allocation.chargedPayoutFee : side.payoutFeeEstimate) >
          0 && (
          <>
            <dt>
              {t(
                allocation
                  ? 'pricing.payout.charged.fee'
                  : 'pricing.payout.fee',
              )}
            </dt>
            <dd className="text-right">
              {allocation
                ? money(allocation.chargedPayoutFee, side.payCurrency)
                : money(side.payoutFeeEstimate, side.receiveCurrency)}
            </dd>
          </>
        )}
        {allocation && allocation.deductedProcessingFee > 0 && (
          <>
            <dt>{t('pricing.processing.deducted.fee')}</dt>
            <dd className="text-right">
              {money(allocation.deductedProcessingFee, side.receiveCurrency)}
            </dd>
          </>
        )}
        {allocation && allocation.deductedPayoutFee > 0 && (
          <>
            <dt>{t('pricing.payout.fee')}</dt>
            <dd className="text-right">
              {money(allocation.deductedPayoutFee, side.receiveCurrency)}
            </dd>
          </>
        )}
        <dt className="font-semibold">{t('receipt.total.due.label')}</dt>
        <dd className="text-right font-semibold">
          {money(side.chargeAmount, side.payCurrency)}
        </dd>
        <dt className="font-semibold">{t('receipt.you.receive.label')}</dt>
        <dd className="text-right font-semibold">
          {money(side.receiveAmount, side.receiveCurrency)}
        </dd>
      </dl>
      <p className="text-xs text-(--mp-text-muted)">
        {t('pricing.fee.estimate.notice')}
      </p>
    </div>
  )
}
