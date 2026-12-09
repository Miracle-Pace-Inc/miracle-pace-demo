import { Button } from '@/ui/components/button'
import { Card, CardContent } from '@/ui/components/card'
import { Input } from '@/ui/components/input'
import { Label } from '@/ui/components/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/ui/components/select'
import { ArrowLeftRight } from 'lucide-react'

import { useTranslation } from 'react-i18next'
import { formatDecimal } from '@/utils/money'
import { order, posterForm as formState } from '@/snapshot'

export function PostedOrderFields({
  onViewOffer,
}: {
  onViewOffer: () => void
}) {
  const { t } = useTranslation()
  const buyAmount = (order.poster.receiveMinor / 100).toFixed(2)
  const referenceRate = order.rate,
    exchangeRate = order.rate
  const inputClassName =
    'min-h-12 rounded border-(--mp-border) px-5 text-base font-medium text-(--mp-text-body) placeholder:text-(--mp-text-muted) focus:border-(--mp-brand) transition-all duration-300'
  const currencies = [
    { code: order.poster.payCurrency },
    { code: order.poster.receiveCurrency },
  ]
  const tradeAmountLimitHint = t('demo.fixedOrder', { id: order.id })
  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-6">
          <p
            className="rounded-md border border-(--mp-border) bg-(--mp-brand)/5 px-4 py-3 text-sm text-(--mp-text-body)"
            role="status"
          >
            {t('market.currency.availability')}
          </p>
          <div className="grid grid-cols-11 items-end gap-4">
            <div className="col-span-5">
              <Label htmlFor="sellCurrency" className="mb-2">
                {t('from.label')}
              </Label>
              <Select disabled value={formState.sellCurrency}>
                <SelectTrigger id="sellCurrency" className="w-full">
                  <SelectValue placeholder={t('select.label')} />
                </SelectTrigger>
                <SelectContent>
                  {currencies.map((currency) => (
                    <SelectItem key={currency.code} value={currency.code}>
                      {currency.code}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-1 flex justify-center">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="text-(--mp-text-heading) hover:text-(--mp-brand)"
                disabled
                aria-label={t('swap.label')}
                title={t('swap.label')}
              >
                <ArrowLeftRight aria-hidden="true" />
              </Button>
            </div>
            <div className="col-span-5">
              <Label htmlFor="buyCurrency" className="mb-2">
                {t('to.label')}
              </Label>
              <Select disabled value={formState.buyCurrency}>
                <SelectTrigger id="buyCurrency" className="w-full">
                  <SelectValue placeholder={t('select.label')} />
                </SelectTrigger>
                <SelectContent>
                  {currencies.map((currency) => (
                    <SelectItem key={currency.code} value={currency.code}>
                      {currency.code}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="rounded-md border border-(--mp-border) bg-(--mp-brand)/5 px-4 py-3">
            <p className="text-xs font-semibold tracking-wide text-(--mp-text-body)">
              {t('exchange.rate.reference.label')}
            </p>
            <p className="mt-1 font-mono text-base font-semibold text-(--mp-text-heading)">
              {t('exchange.rate.quote.label', {
                buyCurrency: formState.buyCurrency,
                rate: formatDecimal(referenceRate, 4),
                sellCurrency: formState.sellCurrency,
              })}
            </p>
            <p className="mt-2 text-xs font-medium text-(--mp-text-body)">
              {t('demo.sampleRate')}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="sellAmount" className="mb-2">
                {t('sell.amount.label')}
              </Label>
              <Input
                id="sellAmount"
                name="sellAmount"
                value={formState.sellAmount}
                readOnly
                placeholder="0"
                aria-describedby="sellAmountLimitHint"
                className={inputClassName}
              />
              <p
                id="sellAmountLimitHint"
                className="mt-2 text-xs text-(--mp-text-muted)"
              >
                {tradeAmountLimitHint}
              </p>
            </div>
            <div>
              <Label htmlFor="buyAmount" className="mb-2">
                {t('buy.amount.label')}
              </Label>
              <Input
                id="buyAmount"
                value={buyAmount}
                placeholder="0.00"
                readOnly
                className={`${inputClassName} bg-(--mp-bg-muted) text-(--mp-text-heading)`}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="requestedRate" className="mb-2">
              {t('exchange.rate.custom.label')}
            </Label>
            <Input
              id="requestedRate"
              name="requestedRate"
              value={exchangeRate}
              readOnly
              inputMode="decimal"
              placeholder="0.0000"
              className={inputClassName}
            />
          </div>

          <Button
            type="button"
            onClick={onViewOffer}
            className="w-full bg-(--mp-success) font-bold text-white hover:bg-(--mp-success-dark)"
          >
            {t('demo.viewOffer')}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
