import { Button } from '@/ui/components/button'
import { Input } from '@/ui/components/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/ui/components/select'
import { ArrowRightLeft } from 'lucide-react'

import { type Country } from '@/data/countries'

interface ForexChartControlsProps {
  amountFrom: string
  amountTo: string
  buyCurrency: string
  sellCurrency: string
  buyCountry: Country | undefined
  sellCountry: Country | undefined
  countries: Country[]
  onAmountFromChange: (value: string) => void
  onAmountToChange: (value: string) => void
  onSwapCurrencies: () => void
  onBuyCurrencyChange: (value: string) => void
  onSellCurrencyChange: (value: string) => void
  onFromFocus: () => void
  onToFocus: () => void
  t: (key: string) => string
}

interface CurrencyPanelProps {
  amount: string
  currency: string
  country: Country | undefined
  countries: Country[]
  onAmountChange: (value: string) => void
  onCurrencyChange: (value: string) => void
  onFocus: () => void
  t: (key: string) => string
}

function CurrencyPanel({
  amount,
  currency,
  country,
  countries,
  onAmountChange,
  onCurrencyChange,
  onFocus,
  t,
}: CurrencyPanelProps) {
  const countryName = country ? t(`${country.code}.country.label`) : ''

  return (
    <div className="w-full rounded-md border border-slate-200/80 bg-white/95 p-2 shadow-xs transition-colors focus-within:border-(--mp-brand) focus-within:ring-2 focus-within:ring-(--mp-brand)/15 sm:p-3">
      <div className="flex flex-col items-stretch gap-1.5 sm:flex-row sm:items-center sm:gap-3">
        <Input
          type="text"
          inputMode="decimal"
          placeholder={t('amount.placeholder')}
          value={amount}
          onChange={(e) => onAmountChange(e.target.value)}
          onFocus={onFocus}
          className="h-8 min-w-0 flex-1 border-0 bg-transparent px-0 text-lg font-semibold shadow-none focus-visible:ring-0 sm:h-11 sm:text-2xl"
        />
        <Select value={currency} onValueChange={onCurrencyChange}>
          <SelectTrigger className="h-8 w-full shrink-0 border-slate-200 bg-slate-50 px-2 shadow-none hover:bg-slate-100 sm:h-11 sm:w-[140px]">
            <SelectValue>
              {country && (
                <span className="flex min-w-0 items-center gap-2">
                  <img
                    src={country.flag}
                    alt={countryName}
                    className="size-5 rounded-full object-cover sm:size-6"
                  />
                  <span className="truncate font-semibold">
                    {country.currencyCode}
                  </span>
                </span>
              )}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="max-h-80 min-w-[260px]">
            {countries.map((countryOption) => (
              <SelectItem
                key={countryOption.code}
                value={countryOption.currencyCode}
                className="py-2"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <img
                    src={countryOption.flag}
                    alt={t(`${countryOption.code}.country.label`)}
                    className="size-7 rounded-full object-cover"
                  />
                  <span className="flex min-w-0 flex-col">
                    <span className="font-medium">
                      {countryOption.currencyCode}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {t(`${countryOption.currencyCode}.currency.label`)}
                    </span>
                  </span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {country && (
        <div className="mt-2 hidden min-w-0 items-center justify-between gap-3 border-t border-slate-100 pt-2 text-xs text-muted-foreground sm:flex">
          <span className="truncate">
            {t(`${country.currencyCode}.currency.label`)}
          </span>
          <span className="shrink-0 font-medium text-slate-500">
            {country.code}
          </span>
        </div>
      )}
    </div>
  )
}

export function ForexChartControls({
  amountFrom,
  amountTo,
  buyCurrency,
  sellCurrency,
  buyCountry,
  sellCountry,
  countries,
  onAmountFromChange,
  onAmountToChange,
  onSwapCurrencies,
  onBuyCurrencyChange,
  onSellCurrencyChange,
  onFromFocus,
  onToFocus,
  t,
}: ForexChartControlsProps) {
  return (
    <div className="w-full">
      <div className="grid grid-cols-[minmax(0,1fr)_36px_minmax(0,1fr)] items-center gap-2 md:grid-cols-[minmax(0,1fr)_40px_minmax(0,1fr)] md:gap-4">
        <CurrencyPanel
          amount={amountFrom}
          currency={buyCurrency}
          country={buyCountry}
          countries={countries}
          onAmountChange={onAmountFromChange}
          onCurrencyChange={onBuyCurrencyChange}
          onFocus={onFromFocus}
          t={t}
        />

        <div className="flex h-auto w-9 items-center justify-center md:w-10">
          <Button
            variant="ghost"
            size="icon"
            onClick={onSwapCurrencies}
            title={t('swap.label')}
            className="size-9 cursor-pointer rounded-full border border-slate-200 bg-white text-slate-600 shadow-xs hover:border-(--mp-brand) hover:bg-white hover:text-(--mp-brand) md:size-10"
          >
            <ArrowRightLeft className="size-4 md:size-5" />
          </Button>
        </div>

        <CurrencyPanel
          amount={amountTo}
          currency={sellCurrency}
          country={sellCountry}
          countries={countries}
          onAmountChange={onAmountToChange}
          onCurrencyChange={onSellCurrencyChange}
          onFocus={onToFocus}
          t={t}
        />
      </div>
    </div>
  )
}
