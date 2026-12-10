import { useEffect, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { Menu, X } from 'lucide-react'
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
  useEffect(() => {
    if (!open) return
    const desktop = window.matchMedia('(min-width: 48rem)')
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false)
    }
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [open])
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
            ? 'block py-3 text-(--mp-text-body) hover:text-(--mp-brand) aria-[current=page]:font-semibold aria-[current=page]:text-(--mp-brand)'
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
    <header className="fixed top-0 left-0 z-9 flex h-10 w-full items-center gap-8 bg-(--mp-brand) px-4 font-medium text-white shadow md:h-20 md:px-9">
      <a
        href={href('home')}
        className="ml-5 shrink-0 text-2xl font-bold md:ml-0"
      >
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
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger asChild>
          <button
            aria-label={t('menu.label')}
            className="ml-auto p-2 md:hidden"
          >
            <Menu className="size-6" />
          </button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in-0" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed inset-y-0 right-0 z-50 flex w-64 max-w-full flex-col gap-4 overflow-y-auto border-l bg-white text-foreground shadow-lg motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:slide-in-from-right motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=closed]:slide-out-to-right"
          >
            <Dialog.Title className="p-4 font-semibold">
              {t('menu.label')}
            </Dialog.Title>
            <Dialog.Close
              aria-label={t('close.label')}
              className="absolute top-4 right-4 rounded-xs opacity-70 hover:opacity-100 focus-visible:ring-2"
            >
              <X className="size-4" />
            </Dialog.Close>
            <nav
              aria-label={tr('Main navigation', '主导航')}
              className="flex flex-col px-4"
            >
              {navigation(true)}
              <div className="mt-4 border-t pt-4">
                <LanguageSelect />
              </div>
            </nav>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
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
