import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'

for (const [lang, home, experience, contact, privacy, terms] of [
  [
    'en',
    'USD and CAD exchange',
    'Product experience',
    'Contact Us',
    'Privacy Policy',
    'Terms of Service',
  ],
  ['zh', '美元与加元换汇', '产品体验', '联系我们', '隐私政策', '服务条款'],
]) {
  test(
    'public navigation and original policy documents in ' + lang,
    async ({ page, context, baseURL, isMobile }) => {
      const origin = new URL(baseURL!).origin
      const unexpected: string[] = []
      await page.route('**/*', (route) => {
        const req = route.request()
        if (
          new URL(req.url()).origin !== origin ||
          req.method() !== 'GET' ||
          ['fetch', 'xhr'].includes(req.resourceType())
        ) {
          unexpected.push(req.url())
          return route.abort()
        }
        return route.continue()
      })
      page.on('websocket', (ws) => unexpected.push(ws.url()))
      page.on('pageerror', (e) => unexpected.push(e.message))
      page.on('response', (r) => {
        if (r.status() >= 400) unexpected.push(r.url())
      })
      await page.goto('./?lang=' + lang)
      await expect(page.getByRole('heading', { name: home })).toBeVisible()
      await expect(page.locator('canvas')).toBeVisible()
      await expect(page.locator('body')).not.toContainText(
        /Mock payments|Demo account|演示账户|模拟支付/,
      )
      if (isMobile) await page.locator('header').getByRole('button').click()
      await page
        .locator('header nav')
        .getByRole('link', { name: experience })
        .click()
      await expect(
        page.getByRole('heading', { name: experience, exact: true }),
      ).toBeVisible()
      await expect(
        page.locator('main a[href*="section=dashboard"]'),
      ).toHaveCount(1)
      await expect(page.locator('main a[href*="market.html"]')).toHaveCount(1)
      await page.locator('footer').getByRole('link', { name: contact }).click()
      await expect(page.getByRole('heading', { name: contact })).toBeVisible()
      await context.grantPermissions(['clipboard-read', 'clipboard-write'], {
        origin,
      })
      for (const address of [
        'support@miraclepace.com',
        'miraclepaceinc@outlook.com',
      ]) {
        await expect(
          page.getByRole('link', { name: address, exact: true }),
        ).toHaveAttribute('href', 'mailto:' + address)
        await page
          .getByRole('button', {
            name: new RegExp(address.replaceAll('.', '\\.')),
          })
          .click()
        await expect(page.getByRole('status')).toContainText(address)
        expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
          address,
        )
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true)
      for (const [label, file] of [
        [privacy, 'privacy-policy'],
        [terms, 'terms-of-service'],
      ]) {
        await page
          .locator('footer')
          .getByRole('link', { name: label, exact: true })
          .click()
        await page.reload()
        const article = page.locator('article[lang=en]')
        const source = await readFile('src/legal/' + file + '.txt', 'utf8')
        await expect(article.getByRole('heading', { level: 2 })).toHaveText(
          Array.from(source.matchAll(/^## (.+)$/gm), (m) => m[1]),
        )
        await expect(article).toContainText('October 2026')
        await expect(
          article.getByRole('link', { name: 'support@miraclepace.com' }),
        ).toHaveAttribute('href', 'mailto:support@miraclepace.com')
      }
      await page
        .locator('footer select')
        .selectOption(lang === 'zh' ? 'en' : 'zh')
      await expect(page).toHaveURL(/terms-of-use\.html/)
      await expect(page.locator('html')).toHaveAttribute(
        'lang',
        lang === 'zh' ? 'en' : 'zh-CN',
      )
      expect(unexpected).toEqual([])
    },
  )
}
