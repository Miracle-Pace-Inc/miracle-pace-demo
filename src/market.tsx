import { useTranslation } from 'react-i18next'
import { href, tr } from './navigation'
import { order, post, pricing, posterForm } from './snapshot'
import { PageTitle } from './original/page-title'
import { PricingReceipt } from './original/pricing-receipt'
import { PostedOrderFields } from './original/post/form-fields'
import { BuySellSummary } from './original/post/summary'
import { PostRow } from './original/post-row'
import { lazy, Suspense } from 'react'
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
export function Home({
  showOrders = false,
  completed = false,
}: {
  showOrders?: boolean
  completed?: boolean
}) {
  const { t } = useTranslation()
  return (
    <div className="mt-24 mb-20">
      <div className="container mx-auto px-4">
        {showOrders ? (
          <h1 className="sr-only">{t('home.label')}</h1>
        ) : (
          <header className="mx-auto mb-6 flex max-w-5xl flex-wrap items-end justify-between gap-4 rounded-lg bg-(--mp-brand) py-2 text-white">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                {tr('USD and CAD exchange', '美元与加元换汇')}
              </h1>
              <p className="mt-2 text-white/90">
                {tr(
                  'Explore how Miracle Pace brings a currency exchange from quote to settlement.',
                  '了解 Miracle Pace 如何从双方报价完成换汇与结算。',
                )}
              </p>
            </div>
            <a
              className="rounded-md bg-white px-4 py-2 font-semibold text-(--mp-brand) shadow-sm hover:bg-slate-100"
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
                          <TableCell>{t('no.available.posts.label')}</TableCell>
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
