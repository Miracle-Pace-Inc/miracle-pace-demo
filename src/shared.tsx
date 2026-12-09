import { useState } from 'react'
import { Menu } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  type Page,
  href,
  language,
  languageHref,
  page,
  tr,
  type Language,
} from './navigation'

export function LanguageSelect() {
  const { t } = useTranslation()
  return (
    <select
      aria-label={t('business.language')}
      className="rounded-md border bg-background p-2 text-sm text-foreground"
      value={language}
      onChange={(e) =>
        location.assign(languageHref(e.target.value as Language))
      }
    >
      <option value="en">English</option>
      <option value="zh">简体中文</option>
    </select>
  )
}
export function Header() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const links: { to: Page; label: string }[] = [
    { to: 'home', label: t('home.label') },
    { to: 'experience', label: tr('Product experience', '产品体验') },
    { to: 'contact', label: tr('Contact Us', '联系我们') },
  ]
  const active = ['market', 'offers', 'quote'].includes(page)
    ? 'experience'
    : page
  function navigation(mobile: boolean) {
    return links.map(({ to, label }) => (
      <a
        key={to}
        href={href(to)}
        aria-current={active === to ? 'page' : undefined}
        className={
          mobile
            ? 'rounded py-2'
            : active === to
              ? 'text-white'
              : 'text-white/80 hover:text-white'
        }
      >
        {label}
      </a>
    ))
  }
  return (
    <header className="fixed top-0 left-0 z-9 flex h-14 w-full items-center gap-8 bg-(--mp-brand) px-4 font-medium text-white shadow md:h-20 md:px-9">
      <a href={href('home')} className="shrink-0 text-2xl font-bold">
        Miracle Pace
      </a>
      <nav
        aria-label={tr('Main navigation', '主导航')}
        className="hidden flex-1 items-center gap-8 md:flex"
      >
        {navigation(false)}
      </nav>
      <div className="ml-auto hidden md:block">
        <LanguageSelect />
      </div>
      <button
        aria-expanded={open}
        aria-controls="mobile-navigation"
        aria-label={t('menu.label')}
        onClick={() => setOpen(!open)}
        className="ml-auto p-2 md:hidden"
      >
        <Menu />
      </button>
      {open && (
        <nav
          id="mobile-navigation"
          aria-label={tr('Main navigation', '主导航')}
          className="absolute top-full right-0 grid w-64 gap-1 rounded-b bg-white p-4 text-(--mp-text-body) shadow-md md:hidden"
        >
          {navigation(true)}
          <LanguageSelect />
        </nav>
      )}
    </header>
  )
}
export function Footer() {
  const { t } = useTranslation()
  return (
    <footer className="bg-(--mp-brand-footer) py-5 text-white">
      <div className="container mx-auto flex flex-wrap items-center justify-between gap-4 px-4">
        <div className="space-y-2 text-sm">
          <p>{t('footer.copyright.label')}</p>
          <nav
            aria-label={tr('Footer navigation', '页脚导航')}
            className="flex flex-wrap gap-x-5 gap-y-2 underline underline-offset-2"
          >
            <a href={href('terms')}>{tr('Terms of Service', '服务条款')}</a>
            <a href={href('privacy')}>{tr('Privacy Policy', '隐私政策')}</a>
            <a href={href('contact')}>{tr('Contact Us', '联系我们')}</a>
          </nav>
        </div>
        <LanguageSelect />
      </div>
    </footer>
  )
}
