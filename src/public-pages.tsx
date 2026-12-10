import { useState } from 'react'
import { ArrowLeftRight, ArrowRight, BookOpen, Mail } from 'lucide-react'
import { businessHref, href, language, page, tr } from './navigation'
import { Button } from './ui/components/button'
import { Card, CardContent } from './ui/components/card'
import { MarkdownContent } from './legal/document'
import terms from './legal/terms-of-service.txt?raw'
import privacy from './legal/privacy-policy.txt?raw'

const addresses = [
  'support@miraclepace.com',
  'miraclepaceinc@outlook.com',
] as const

export function ProductExperience() {
  const choices = [
    {
      label: tr('Exchange workflow', '换汇流程'),
      description: tr(
        'Follow order MP-1042 from a USD/CAD quote to its settlement receipt.',
        '从 MP-1042 的美元与加元报价开始，查看订单如何成交并生成结算回执。',
      ),
      path: href('market'),
      Icon: ArrowLeftRight,
    },
    {
      label: tr('Business workspace', '商务工作台'),
      description: tr(
        'Trace the same order through payments, journal entries and a statement review.',
        '沿同一笔订单查看收付、记账凭证和通道账单的差额复核。',
      ),
      path: businessHref('dashboard'),
      Icon: BookOpen,
    },
  ]
  return (
    <section className="mx-auto max-w-5xl px-4 pt-24 pb-20 md:pt-32">
      <h1 className="mb-6 text-3xl font-bold text-white">
        {tr('Product experience', '产品体验')}
      </h1>
      <div className="grid gap-5 md:grid-cols-2">
        {choices.map(({ label, description, path, Icon }) => (
          <a
            key={path}
            href={path}
            className="group rounded-xl border border-(--mp-border) bg-white p-6 shadow-sm hover:border-(--mp-brand)"
          >
            <Icon aria-hidden="true" className="mb-5 text-(--mp-brand)" />
            <h2 className="flex items-center justify-between text-xl font-semibold text-(--mp-text-heading)">
              {label}
              <ArrowRight
                aria-hidden="true"
                className="size-5 text-(--mp-brand)"
              />
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-(--mp-text-body)">
              {description}
            </p>
          </a>
        ))}
      </div>
    </section>
  )
}
export function Contact() {
  const [notice, setNotice] = useState('')
  async function copy(address: string) {
    try {
      await navigator.clipboard.writeText(address)
      setNotice(tr('Copied', '已复制') + ' · ' + address)
    } catch {
      setNotice(
        tr(
          'Select the address to copy it manually.',
          '请选中邮箱地址并手动复制。',
        ),
      )
    }
  }
  return (
    <section className="mx-auto max-w-3xl px-4 pt-24 pb-20 md:pt-32">
      <Card>
        <CardContent className="p-6 md:p-10">
          <h1 className="text-3xl font-bold text-(--mp-text-heading)">
            {tr('Contact Us', '联系我们')}
          </h1>
          <p className="mt-3 text-(--mp-text-body)">Miracle Pace Inc.</p>
          <p id="email-contact" className="mt-2 text-sm text-(--mp-text-body)">
            {tr(
              'Contact us by email. Choose an address below to open your email app, or copy it into your preferred mail service.',
              '请通过电子邮件联系我们。选择下方邮箱可打开邮件应用，也可以复制地址到常用邮箱发送。',
            )}
          </p>
          <div className="mt-6 divide-y border-y">
            {addresses.map((address, i) => (
              <section
                key={address}
                className="flex flex-wrap items-center justify-between gap-4 py-5"
              >
                <div>
                  <h2 className="mb-1 font-semibold">
                    {i === 0
                      ? tr('Customer support', '客户支持')
                      : tr('Company enquiries', '公司联系')}
                  </h2>
                  <a
                    href={'mailto:' + address}
                    className="break-all text-(--mp-brand) underline underline-offset-2"
                  >
                    {address}
                  </a>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" asChild>
                    <a
                      href={'mailto:' + address}
                      aria-label={tr('Write email to ', '写邮件给 ') + address}
                    >
                      <Mail aria-hidden="true" />
                      {tr('Write email', '写邮件')}
                    </a>
                  </Button>
                  <Button
                    variant="ghost"
                    aria-label={tr('Copy address ', '复制邮箱 ') + address}
                    onClick={() => copy(address)}
                  >
                    {tr('Copy address', '复制邮箱')}
                  </Button>
                </div>
              </section>
            ))}
          </div>
          <p
            role="status"
            className="mt-3 empty:hidden text-sm text-(--mp-text-body)"
          >
            {notice}
          </p>
        </CardContent>
      </Card>
    </section>
  )
}
export function Policy() {
  const isTerms = page === 'terms'
  return (
    <div className="mx-auto max-w-4xl px-4 pt-24 pb-20 md:pt-32">
      <Card>
        <CardContent className="p-6 md:p-10">
          {language === 'zh' && (
            <p className="mb-3 text-sm text-(--mp-text-body)">
              以下为英文原文。
            </p>
          )}
          <article lang="en" className="break-words text-(--mp-text-body)">
            <h1 className="mb-5 text-3xl font-bold text-(--mp-text-heading)">
              {isTerms ? 'Terms of Service' : 'Privacy Policy'}
            </h1>
            <MarkdownContent content={isTerms ? terms : privacy} />
          </article>
          {isTerms && (
            <aside className="mt-5 rounded-md border border-(--mp-border) bg-(--mp-bg-muted) p-4 text-sm">
              {tr(
                'For enquiries under section 9, please use email. ',
                '关于第 9 节的联系事项，请通过电子邮件与我们联系。',
              )}
              <a
                className="font-medium text-(--mp-brand) underline underline-offset-2"
                href={href('contact')}
              >
                {tr('View contact email addresses', '查看联系邮箱')}
              </a>
            </aside>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
