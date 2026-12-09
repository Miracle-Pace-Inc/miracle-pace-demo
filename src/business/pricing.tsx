import { useState } from 'react'
import Decimal from 'decimal.js'
import { useTranslation } from 'react-i18next'
import { language, tr } from '../navigation'
import { Details, Panel } from '../original/admin/ui'
import { order } from '../snapshot'
import { Button } from '../ui/components/button'
import { Input } from '../ui/components/input'

// The USD/CAD example has zero processing and payout fees.
const rate = new Decimal(order.rate)
function quote(cadCents: string) {
  const cents = (n: Decimal) => n.toDecimalPlaces(0, Decimal.ROUND_HALF_UP)
  const usd = cents(
    new Decimal(cadCents).div(rate).toDecimalPlaces(12, Decimal.ROUND_HALF_UP),
  )
  const cad = cents(usd.times(rate))
  const spread = cents(cad.times(order.spreadBps).div(10000))
  return {
    foreignUsdMinor: usd.toFixed(0),
    nominalCadMinor: cad.toFixed(0),
    spreadCadMinor: spread.toFixed(0),
    totalCadMinor: cad.plus(spread).toFixed(0),
  }
}

export function Pricing() {
  const { t } = useTranslation()
  const submitted = new URLSearchParams(location.search).get('cadMinor') ?? ''
  const valid = /^[1-9][0-9]{0,11}$/.test(submitted)
  const [amount, setAmount] = useState(
    valid ? submitted : String(order.accepter.receiveMinor),
  )
  const result = valid && amount === submitted ? quote(submitted) : null
  return (
    <Panel title={t('business.section.pricing')}>
      <div className="space-y-5">
        <Details
          row={{
            referenceRate: order.rate,
            userExchangeRate: order.posterRate,
            spreadBps: order.spreadBps,
          }}
        />
        <p className="text-sm text-muted-foreground">
          {tr(
            'Use this order’s USD/CAD policy to preview a new amount. The sample has zero processing and payout fees.',
            '使用本单的 USD/CAD 策略试算其他金额。本样例的支付处理费和付款费均为零。',
          )}
        </p>
        <form
          className="flex max-w-md items-end gap-3"
          method="get"
          action="./settlement.html"
        >
          <input type="hidden" name="section" value="pricing" />
          {language === 'zh' && <input type="hidden" name="lang" value="zh" />}
          <label className="grow space-y-1 text-sm">
            {tr('CAD amount before spread (cents)', '点差前加元金额（分）')}
            <Input
              required
              name="cadMinor"
              inputMode="numeric"
              pattern="[1-9][0-9]{0,11}"
              maxLength={12}
              title={tr(
                'Enter a positive integer of up to 12 digits.',
                '请输入不超过 12 位的正整数。',
              )}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </label>
          <Button type="submit">{t('business.calculate')}</Button>
        </form>
        {result && (
          <div className="space-y-3" aria-live="polite">
            <h3 className="font-medium">{tr('Simulated quote', '试算报价')}</h3>
            <Details row={result} />
          </div>
        )}
      </div>
    </Panel>
  )
}
