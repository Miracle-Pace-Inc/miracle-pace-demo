import type { DemoPost as TradeDto } from '@/snapshot'
import { Button } from '@/ui/components/button'
import { useTranslation } from 'react-i18next'

import {
  divideDecimal,
  formatDecimal,
  minorUnitToDecimalString,
  multiplyDecimal,
} from '@/utils/money'

interface PostRowProps {
  ownPost?: boolean
  actionLabel?: string
  post: TradeDto
  onAction: (post: TradeDto, mode: 'buy' | 'modify') => void
}

export function PostRow({
  post,
  onAction,
  ownPost = false,
  actionLabel,
}: PostRowProps) {
  const { t } = useTranslation()

  const { primaryCurrency, secondaryCurrency, amount, rate } = post

  const isOwnPost = ownPost
  const side = isOwnPost ? post.pricing?.poster : post.pricing?.accepter

  return (
    <tr className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-md border border-(--mp-border-light) p-4 md:table-row md:border-0 md:p-0">
      <td className="col-span-2 block p-0 text-base font-medium md:table-cell md:px-3 md:py-5 md:text-inherit md:font-normal">
        {t('trade.buy.with.label', {
          buy: side?.receiveCurrency ?? primaryCurrency,
          sell: side?.payCurrency ?? secondaryCurrency,
        })}
      </td>
      <td className="block p-0 text-(--mp-danger) md:table-cell md:px-3 md:py-5">
        {t('trade.seller.selling.label', {
          amount: minorUnitToDecimalString(side?.receiveAmount ?? amount),
          currency: side?.receiveCurrency ?? primaryCurrency,
        })}
      </td>
      <td className="block p-0 md:table-cell md:px-3 md:py-5">
        {t('trade.for.amount.label', {
          amount: minorUnitToDecimalString(
            side?.exchangeAmount ?? multiplyDecimal(amount, rate, 0),
          ),
          currency: side?.payCurrency ?? secondaryCurrency,
        })}
      </td>
      <td className="col-span-2 block p-0 md:table-cell md:px-3 md:py-5">
        {side
          ? t('exchange.rate.quote.label', {
              rate: divideDecimal(
                String(side.exchangeAmount),
                String(side.receiveAmount),
                4,
              ),
              buyCurrency: side.receiveCurrency,
              sellCurrency: side.payCurrency,
            })
          : t('trade.rate.label', {
              rate: formatDecimal(rate, 4),
              primary: primaryCurrency,
              secondary: secondaryCurrency,
            })}
      </td>
      <td className="col-span-2 block p-0 md:table-cell md:px-3 md:py-5">
        {isOwnPost ? (
          <Button
            size="lg"
            className="w-full bg-(--mp-success) text-white hover:bg-(--mp-success-darker) md:w-auto"
            onClick={() => onAction(post, 'modify')}
          >
            {actionLabel ?? t('modify.label')}
          </Button>
        ) : (
          <Button
            size="lg"
            className="w-full bg-(--mp-success) text-white hover:bg-(--mp-success-darker) md:w-auto"
            onClick={() => onAction(post, 'buy')}
          >
            {actionLabel ?? t('buy.label')}
          </Button>
        )}
      </td>
    </tr>
  )
}
