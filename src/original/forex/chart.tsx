import { Button } from '@/ui/components/button'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { order } from '@/snapshot'
import { countries, getCountryByCurrency } from '@/data/countries'

import { type TimeInterval, sampleTime, useForexData } from '../use-forex-data'
import { ForexChartCanvas, type ForexChartPoint } from './chart-canvas'
import { ForexChartControls } from './chart-controls'
import {
  formatChartDate,
  formatTwoDecimals,
  sanitizeToTwoDecimals,
} from './chart-utils'

interface ForexChartProps {
  buyCurrency?: string
  sellCurrency?: string
  onCurrencyChange?: (buy: string, sell: string) => void
}

export function ForexChart({
  buyCurrency: initialBuy = 'USD',
  sellCurrency: initialSell = 'CAD',
  onCurrencyChange,
}: ForexChartProps) {
  const { t } = useTranslation()
  const [buyCurrency, setBuyCurrency] = useState(initialBuy)
  const [sellCurrency, setSellCurrency] = useState(initialSell)
  const [activeInterval, setActiveInterval] = useState<TimeInterval>('day')

  const [amountFrom, setAmountFrom] = useState('1.00')
  const [amountTo, setAmountTo] = useState('')
  const [lastEdited, setLastEdited] = useState<'from' | 'to'>('from')

  const { data, isLoading } = useForexData({
    buyCurrency,
    sellCurrency,
    interval: activeInterval,
  })

  const timeRanges = useMemo(
    () =>
      [
        {
          label: t('time.range.year.label'),
          shortLabel: t('time.range.year.short.label'),
          value: 'year',
        },
        {
          label: t('time.range.month.label'),
          shortLabel: t('time.range.month.short.label'),
          value: 'month',
        },
        {
          label: t('time.range.day.label'),
          shortLabel: t('time.range.day.short.label'),
          value: 'day',
        },
        {
          label: t('time.range.hour.label'),
          shortLabel: t('time.range.hour.short.label'),
          value: 'hour',
        },
      ] as { label: string; shortLabel: string; value: TimeInterval }[],
    [t],
  )

  const chartData = useMemo<ForexChartPoint[]>(() => {
    if (!data?.results) return []
    let { results } = data
    // Filter for 24h if hourly
    if (activeInterval === 'hour') {
      const now = sampleTime
      const cutoff = now - 24 * 60 * 60 * 1000
      results = results.filter((e) => e.t >= cutoff)
    }

    return results.map((e) => ({
      label: formatChartDate(e.t, activeInterval),
      polygonRate: e.c,
      miracleRate:
        buyCurrency === 'USD'
          ? e.c * (1 + order.spreadBps / 10000)
          : e.c / (1 + order.spreadBps / 10000),
    }))
  }, [data, activeInterval, buyCurrency])

  const latestRate = useMemo(() => {
    if (!data?.results?.length) return null
    return data.results[data.results.length - 1].c
  }, [data])

  const rateChange = useMemo(() => {
    if (chartData.length < 2) return null

    const firstRate = chartData[0].polygonRate
    const lastRate = chartData[chartData.length - 1].polygonRate
    const delta = lastRate - firstRate
    const percent = firstRate === 0 ? 0 : (delta / firstRate) * 100

    return {
      delta,
      percent,
      isPositive: delta > 0,
      isNegative: delta < 0,
    }
  }, [chartData])

  // Calculate amount conversions
  useEffect(() => {
    if (!latestRate) {
      setAmountTo('')
      return
    }

    if (lastEdited !== 'from') return
    const base = amountFrom === '' ? 0 : Number(amountFrom)
    const val = base * latestRate
    setAmountTo(formatTwoDecimals(val))
  }, [amountFrom, latestRate, lastEdited])

  useEffect(() => {
    if (!latestRate) return
    if (lastEdited !== 'to') return
    const quote = amountTo === '' ? 0 : Number(amountTo)
    const val = quote / latestRate
    setAmountFrom(formatTwoDecimals(val))
  }, [amountTo, latestRate, lastEdited])

  const handleSwapCurrencies = () => {
    const newBuy = sellCurrency
    const newSell = buyCurrency
    setBuyCurrency(newBuy)
    setSellCurrency(newSell)
    onCurrencyChange?.(newBuy, newSell)
  }

  const handleBuyCurrencyChange = (value: string) => {
    if (value === sellCurrency) return handleSwapCurrencies()
    setBuyCurrency(value)
    onCurrencyChange?.(value, sellCurrency)
  }

  const handleSellCurrencyChange = (value: string) => {
    if (value === buyCurrency) return handleSwapCurrencies()
    setSellCurrency(value)
    onCurrencyChange?.(buyCurrency, value)
  }

  const buyCountry = getCountryByCurrency(buyCurrency)
  const sellCountry = getCountryByCurrency(sellCurrency)

  return (
    <div className="relative rounded-lg border border-slate-200/80 bg-(--mp-bg-panel) p-3 shadow-sm sm:p-4">
      <ForexChartControls
        amountFrom={amountFrom}
        amountTo={amountTo}
        buyCurrency={buyCurrency}
        sellCurrency={sellCurrency}
        buyCountry={buyCountry}
        sellCountry={sellCountry}
        countries={countries}
        onAmountFromChange={(value) => {
          setLastEdited('from')
          setAmountFrom(sanitizeToTwoDecimals(value))
        }}
        onAmountToChange={(value) => {
          setLastEdited('to')
          setAmountTo(sanitizeToTwoDecimals(value))
        }}
        onSwapCurrencies={handleSwapCurrencies}
        onBuyCurrencyChange={handleBuyCurrencyChange}
        onSellCurrencyChange={handleSellCurrencyChange}
        onFromFocus={() => setLastEdited('from')}
        onToFocus={() => setLastEdited('to')}
        t={t}
      />

      {/* Rate Display */}
      <div className="my-3 flex flex-col gap-2 sm:my-4 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <strong className="flex flex-wrap items-center gap-2 rounded-md bg-white/75 px-2.5 py-1.5 text-left text-xs text-muted-foreground ring-1 ring-slate-200/70 sm:px-3 sm:py-2 sm:text-sm">
          <span className="font-medium text-slate-700">
            {latestRate
              ? t('current.rate.label', {
                  buy: buyCurrency,
                  sell: sellCurrency,
                  rate: latestRate.toFixed(4),
                })
              : t('loading.rate.label')}
          </span>
          {rateChange && (
            <span
              className={
                rateChange.isPositive
                  ? 'rounded-sm bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700'
                  : rateChange.isNegative
                    ? 'rounded-sm bg-rose-50 px-1.5 py-0.5 font-semibold text-rose-700'
                    : 'rounded-sm bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-600'
              }
            >
              {rateChange.isPositive ? '+' : ''}
              {rateChange.delta.toFixed(4)} / {rateChange.isPositive ? '+' : ''}
              {rateChange.percent.toFixed(2)}%
            </span>
          )}
        </strong>

        {/* Time Range Selector */}
        <div
          className="grid grid-cols-4 rounded-md border border-slate-200 bg-white p-0.5 shadow-xs sm:flex sm:p-1"
          role="group"
          aria-label={t('chart.time.range.label')}
        >
          {timeRanges.map((range) => {
            const isActive = activeInterval === range.value

            return (
              <Button
                key={range.value}
                variant="ghost"
                size="sm"
                aria-pressed={isActive}
                onClick={() => setActiveInterval(range.value)}
                className={
                  isActive
                    ? 'h-7 min-w-0 rounded-sm bg-(--mp-brand) px-2 text-xs font-semibold text-white shadow-xs hover:bg-(--mp-brand-darker) sm:h-8 sm:min-w-14 sm:px-3 sm:text-sm'
                    : 'h-7 min-w-0 rounded-sm px-2 text-xs text-slate-600 hover:bg-slate-100 hover:text-slate-900 sm:h-8 sm:min-w-14 sm:px-3 sm:text-sm'
                }
              >
                <span className="sm:hidden">{range.shortLabel}</span>
                <span className="hidden sm:inline">{range.label}</span>
              </Button>
            )
          })}
        </div>
      </div>

      <ForexChartCanvas isLoading={isLoading} chartData={chartData} t={t} />
    </div>
  )
}
