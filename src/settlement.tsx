import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { businessHref, businessMenu, href, tr } from './navigation'
import { order } from './snapshot'
import { LanguageSelect } from './shared'
import { Panel } from './original/admin/ui'
import { Button } from './ui/components/button'
import { Pricing } from './business/pricing'
import { OrderDetail } from './business/order-detail'
import { Dashboard, Trades, FinanceView } from './business/finance'
import { differences, statement } from './business/statement'
import { StatementEntry, StatementList } from './business/statement-review'
import { KycReview, caseId } from './business/kyc'

function WorkspaceNotice() {
  const { t } = useTranslation()
  const key = 'miracle-pace:workspace-introduction'
  const [visible] = useState(() => {
    try {
      return !sessionStorage.getItem(key)
    } catch {
      return true
    }
  })
  useEffect(() => {
    try {
      sessionStorage.setItem(key, 'seen')
    } catch {
      /* Storage is optional for viewing. */
    }
  }, [])
  return visible ? (
    <p className="rounded-lg border bg-card px-4 py-3 text-sm">
      {t('business.mockNotice')}
    </p>
  ) : null
}

export default function Settlement() {
  const { t } = useTranslation()
  const params = new URLSearchParams(location.search)
  const section = params.get('section') || 'trade'
  const difference =
    params.get('statementId') === statement.statementId
      ? differences.find((row) => row.entry.entryId === params.get('entryId'))
      : undefined
  useEffect(() => {
    function followFragment() {
      const target = document.getElementById(location.hash.slice(1))
      if (target instanceof HTMLDetailsElement) target.open = true
      target?.scrollIntoView()
      if (target?.hasAttribute('tabindex'))
        target.focus({ preventScroll: true })
    }
    followFragment()
    window.addEventListener('hashchange', followFragment)
    return () => window.removeEventListener('hashchange', followFragment)
  }, [])
  const navSection =
    section === 'statement-entry'
      ? 'exceptions'
      : section === 'trade'
        ? 'trades'
        : section === 'kyc-detail'
          ? 'kyc'
          : section
  function content() {
    switch (section) {
      case 'pricing':
        return <Pricing />
      case 'dashboard':
        return <Dashboard />
      case 'trades':
        return <Trades />
      case 'trade':
        if (!params.has('tradeId') || params.get('tradeId') === order.id)
          return <OrderDetail difference={difference} />
        break
      case 'reports':
      case 'orders':
      case 'income':
      case 'mock-reconciliation':
      case 'exceptions':
        return <FinanceView section={section} />
      case 'statements':
        return (
          <Panel title={t('business.section.statements')}>
            <StatementList />
          </Panel>
        )
      case 'statement-entry':
        if (difference) return <StatementEntry row={difference} />
        break
      case 'kyc':
        return <KycReview detail={false} />
      case 'kyc-detail':
        if (params.get('caseId') === caseId) return <KycReview detail />
        break
    }
    return (
      <Panel title={t('business.empty')}>
        <Button asChild variant="outline">
          <a href={businessHref('dashboard')}>
            {t('business.section.dashboard')}
          </a>
        </Button>
      </Panel>
    )
  }
  return (
    <main className="min-h-screen bg-muted/30 text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b bg-background px-6 py-4">
        <div>
          <h1 className="text-xl font-semibold">{t('business.title')}</h1>
          <p className="text-sm text-muted-foreground">
            {t('business.subtitle')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a
            className="text-sm underline underline-offset-2"
            href={href('home')}
          >
            {tr('Home', '官网首页')}
          </a>
          <LanguageSelect />
          <span className="text-sm">{tr('Reviewer', '审核员')}</span>
          <Button variant="outline" asChild>
            <a href={href('market')}>{t('demo.restart')}</a>
          </Button>
        </div>
      </header>
      <div className="mx-auto grid max-w-[1600px] gap-6 px-4 py-6 md:grid-cols-[210px_minmax(0,1fr)] md:px-6">
        <nav
          aria-label={t('business.navigation')}
          className="flex flex-wrap content-start gap-2 md:flex-col"
        >
          {businessMenu.map((id) => (
            <Button
              key={id}
              className="justify-start"
              variant={id === navSection ? 'secondary' : 'ghost'}
              asChild
            >
              <a
                href={businessHref(id)}
                aria-current={id === navSection ? 'page' : undefined}
              >
                {t('business.section.' + id)}
              </a>
            </Button>
          ))}
        </nav>
        <div className="min-w-0 space-y-5">
          <WorkspaceNotice />
          {navSection !== 'kyc' && (
            <p className="text-xs text-muted-foreground">
              {navSection === 'exceptions' || navSection === 'statements'
                ? tr(
                    'Statement amounts are shown in currency units. Journal lines are shown in cents.',
                    '账单金额以元显示，原始凭证分录以分显示。',
                  )
                : section === 'trade'
                  ? tr(
                      'Quotes and payments are shown in currency units. Accounting evidence and journal lines are in cents.',
                      '报价、双方收付和通道金额以元显示，会计核查和凭证分录以分显示。',
                    )
                  : t('business.moneyNotice')}
            </p>
          )}
          {content()}
        </div>
      </div>
    </main>
  )
}
