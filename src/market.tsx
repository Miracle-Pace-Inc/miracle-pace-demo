import { useTranslation } from 'react-i18next'
import { href, tr } from './navigation'
import { order, post, pricing, posterForm } from './snapshot'
import { setOrderCompleted } from './order-session'
import { Button } from './ui/components/button'
import { PageTitle } from './original/page-title'
import { PricingReceipt } from './original/pricing-receipt'
import { PostedOrderFields } from './original/post/form-fields'
import { BuySellSummary } from './original/post/summary'
import { PostRow } from './original/post-row'
import { lazy, Suspense, useState } from 'react'
const ForexChart = lazy(() =>
  import('./original/forex/chart').then(({ ForexChart }) => ({
    default: ForexChart,
  })),
)
import { Card, CardContent, CardHeader, CardTitle } from './ui/components/card'
import {
  Table,
  TableHead,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
} from './ui/components/table'

const viewOffer = () => location.assign(href('quote'))

export function Market() {
  const { t } = useTranslation()
  const total = (order.poster.payMinor / 100).toFixed(2)
  return (
    <>
      <PageTitle />
      <div className="mb-20">
        <div className="container mx-auto px-4">
          <h1 className="sr-only">{t('market.label')}</h1>
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <PostedOrderFields onViewOffer={viewOffer} />
            </div>
            <div className="lg:col-span-7">
              <BuySellSummary
                formState={posterForm}
                buyAmount={(order.poster.receiveMinor / 100).toFixed(2)}
                sellAmount={total}
                exchangeRate={order.posterRate}
                fee="0.00"
                spreadAmount={(order.spreadCadMinor / 100).toFixed(2)}
                total={total}
                selectedCardLabel={tr('Payment card', '付款卡')}
                selectedAccountLabel={tr('USD account', '美元账户')}
                isRateLoading={false}
                isRateUnavailable={false}
                t={t}
              />
              <div className="mt-4">
                <PricingReceipt pricing={pricing} side={pricing.poster} />
              </div>
            </div>
          </div>
          <Card className="mt-6">
            <CardHeader className="border-b-0">
              <CardTitle>{t('all.my.posts.label')}</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Table>
                <TableBody>
                  <PostRow
                    ownPost
                    post={post}
                    actionLabel={t('demo.viewOffer')}
                    onAction={viewOffer}
                  />
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
function CompletedReceipt() {
  const { t } = useTranslation()
  const [error, setError] = useState(false)
  function restart() {
    if (setOrderCompleted(false)) location.replace(href('market'))
    else setError(true)
  }
  return (
    <Card className="mx-auto mb-6 max-w-5xl">
      <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h1 className="font-semibold text-(--mp-text-heading)">
            {order.id} · {t('purchase.success.label')}
          </h1>
          <p className="mt-1 text-sm text-(--mp-text-body)">
            {tr('The accepter paid', '接单方已支付')}{' '}
            {(order.accepter.payMinor / 100).toFixed(2)}{' '}
            {order.accepter.payCurrency}
            {' · '}
            {tr('Received', '已收到')}{' '}
            {(order.accepter.receiveMinor / 100).toFixed(2)}{' '}
            {order.accepter.receiveCurrency}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <a href={href('settlement')}>{t('demo.settlement')}</a>
          </Button>
          <Button variant="outline" onClick={restart}>
            {t('order.restart')}
          </Button>
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {tr(
              'Could not restart in this tab. Please try again.',
              '当前标签页无法重新开始，请重试。',
            )}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

export function Home({
  showOrders = false,
  completed = false,
}: {
  showOrders?: boolean
  completed?: boolean
}) {
  const { t } = useTranslation()
  return (
    <div className={showOrders ? 'mt-24 mb-20' : 'mt-10 mb-20 md:mt-24'}>
      <div className="container mx-auto px-4">
        {showOrders ? (
          completed ? (
            <CompletedReceipt />
          ) : (
            <h1 className="sr-only">{t('home.label')}</h1>
          )
        ) : (
          <header className="mx-auto flex min-h-14 max-w-5xl items-center justify-between gap-2 bg-(--mp-brand) text-white md:mb-6 md:flex-wrap md:items-end md:gap-4 md:rounded-lg md:py-2">
            <div>
              <h1 className="text-lg font-bold leading-tight tracking-tight md:text-3xl">
                {tr('USD and CAD exchange', '美元与加元换汇')}
              </h1>
              <p className="sr-only md:not-sr-only md:mt-2 md:text-white/90">
                {tr(
                  'Explore how Miracle Pace brings a currency exchange from quote to settlement.',
                  '了解 Miracle Pace 如何从双方报价完成换汇与结算。',
                )}
              </p>
            </div>
            <a
              className="shrink-0 rounded-md bg-white px-3 py-1.5 text-sm font-semibold text-(--mp-brand) shadow-sm hover:bg-slate-100 md:px-4 md:py-2 md:text-base"
              href={href('market')}
            >
              {tr('Explore the exchange', '查看换汇流程')}
            </a>
          </header>
        )}
        <div className="mx-auto mb-6 max-w-5xl">
          <Suspense fallback={<div className="h-96" aria-busy="true" />}>
            <ForexChart />
          </Suspense>
        </div>
        {showOrders && (
          <>
            <div className="mx-auto mb-6 max-w-5xl">
              <Card>
                <CardHeader className="flex flex-row items-center border-b-0">
                  <CardTitle className="mb-0">
                    {t('posts.available.label')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <Table>
                    <TableBody>
                      {completed ? (
                        <TableRow>
                          <TableCell>
                            {tr('No open offers.', '暂无待接挂单。')}
                          </TableCell>
                        </TableRow>
                      ) : (
                        <PostRow post={post} onAction={viewOffer} />
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
            <div className="mx-auto mb-6 max-w-5xl">
              <Card>
                <CardHeader className="border-b-0">
                  <CardTitle>{t('recent.trade.history.label')}</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <Table>
                    <TableHeader className="hidden md:table-header-group">
                      <TableRow>
                        {['buy', 'sell', 'amount', 'rate', 'status'].map(
                          (k) => (
                            <TableHead key={k}>
                              {t('history.table.' + k + '.label')}
                            </TableHead>
                          ),
                        )}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {completed ? (
                        <TableRow className="grid grid-cols-2 gap-3 p-3 md:table-row">
                          <TableCell>
                            {order.accepter.receiveCurrency}
                          </TableCell>
                          <TableCell>{order.accepter.payCurrency}</TableCell>
                          <TableCell>
                            {(order.accepter.receiveMinor / 100).toFixed(2)} CAD
                          </TableCell>
                          <TableCell>{order.rate} CAD/USD</TableCell>
                          <TableCell>
                            <a
                              href={href('settlement')}
                              className="text-(--mp-brand) underline"
                            >
                              {order.id} · {t('demo.settlement')}
                            </a>
                          </TableCell>
                        </TableRow>
                      ) : (
                        <TableRow>
                          <TableCell
                            colSpan={5}
                            className="py-4 text-center text-muted-foreground"
                          >
                            {t('no.available.transactions.label')}
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
