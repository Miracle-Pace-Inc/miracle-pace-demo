import { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { language, page, tr } from './navigation'
import './i18n'
import { Home, Market } from './market'
import { useOrderCompleted } from './order-session'
import { Quote } from './quote'
import { Footer, Header } from './shared'
import Background from './original/background'
import './style.css'

const Settlement = lazy(() => import('./settlement'))
const PublicPage = lazy(() =>
  import('./public-pages').then((module) => ({
    default:
      page === 'experience'
        ? module.ProductExperience
        : page === 'contact'
          ? module.Contact
          : module.Policy,
  })),
)
const titles = {
  home: tr('USD and CAD exchange', '美元与加元换汇'),
  experience: tr('Product experience', '产品体验'),
  market: tr('Exchange market', '换汇市场'),
  offers: tr('Offers', '换汇挂单'),
  quote: tr('Order quote', '订单报价'),
  settlement: tr('Business workspace', '商务工作台'),
  contact: tr('Contact Us', '联系我们'),
  privacy: tr('Privacy Policy', '隐私政策'),
  terms: tr('Terms of Service', '服务条款'),
}
document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en'
document.title = titles[page] + ' · Miracle Pace'

function SiteContent() {
  const completed = useOrderCompleted()
  switch (page) {
    case 'home':
      return <Home />
    case 'offers':
      return <Home showOrders completed={completed} />
    case 'market':
      return completed ? <Home showOrders completed /> : <Market />
    case 'quote':
      return completed ? <Home showOrders completed /> : <Quote />
    default:
      return <PublicPage />
  }
}
createRoot(document.getElementById('root')!).render(
  page === 'settlement' ? (
    <Suspense>
      <Settlement />
    </Suspense>
  ) : (
    <>
      <Background />
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">
          <Suspense>
            <SiteContent />
          </Suspense>
        </main>
        <Footer />
      </div>
    </>
  ),
)
