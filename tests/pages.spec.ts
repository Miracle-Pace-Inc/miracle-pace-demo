import { test, expect } from '@playwright/test'
import en from '../src/locales/en_CA.json' with { type: 'json' }
import zh from '../src/locales/zh_CN.json' with { type: 'json' }

for (const [lang, labels] of [
  ['en', en],
  ['zh', zh],
] as const) {
  test(
    'original Market, Home, purchase dialog and workspace in ' + lang,
    async ({ page, baseURL }) => {
      const origin = new URL(baseURL!).origin
      const unexpected: string[] = []
      page.on('pageerror', (e) => unexpected.push(e.message))
      page.on('response', (r) => {
        if (r.status() >= 400) unexpected.push(r.status() + ' ' + r.url())
      })
      page.on('websocket', (ws) => unexpected.push(ws.url()))
      await page.route('**/*', (route) => {
        const u = new URL(route.request().url())
        if (
          u.origin !== origin ||
          !u.pathname.startsWith('/miracle-pace-demo/') ||
          u.pathname.includes('/v2/')
        ) {
          unexpected.push(u.href)
          return route.abort()
        }
        return route.continue()
      })
      const fits = async () =>
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true)
      await page.goto('./market.html?lang=' + lang)
      await expect(page.locator('#sellAmount')).toHaveValue('1350.00')
      await expect(page.locator('#buyAmount')).toHaveValue('1000.00')
      await expect(
        page.getByText(labels['your.post.summary.label']),
      ).toBeVisible()
      await expect(page.getByText('1363.50 CAD').first()).toBeVisible()
      await fits()
      await page
        .getByRole('button', { name: labels['demo.viewOffer'] })
        .first()
        .click()
      const dialog = page.getByRole('alertdialog')
      await expect(dialog).toHaveAccessibleName(labels['buy.post.label'])
      await expect(dialog.getByText('1000.00 USD').first()).toBeVisible()
      await expect(dialog.getByText('1350.00 CAD').first()).toBeVisible()
      await dialog.getByRole('button', { name: labels['close.label'] }).click()
      await expect(page.locator('canvas')).toBeVisible()
      await page.getByRole('group').getByRole('button').last().click()
      await expect(
        page.getByRole('group').getByRole('button').last(),
      ).toHaveAttribute('aria-pressed', 'true')
      await page.locator('input').first().fill('2')
      await expect(page.locator('input').nth(1)).toHaveValue('2.70')
      await page.getByTitle(labels['swap.label']).click()
      await expect(page.locator('input').nth(1)).toHaveValue('1.48')
      await fits()
      await page
        .getByRole('button', { name: labels['buy.label'], exact: true })
        .click()
      await dialog
        .getByRole('button', { name: labels['confirm.purchase.label'] })
        .click()
      await page.reload()
      await expect(
        page.getByText(labels['purchase.success.label'], { exact: false }),
      ).toBeVisible()
      await page
        .getByRole('link', { name: labels['demo.settlement'], exact: true })
        .click()
      const url = page.url()
      await page.goto('about:blank')
      await page.goto(url)
      await expect(page.locator('h1')).toHaveText(labels['business.title'])
      await expect(page.locator('#order')).toContainText('MP-1042')
      await expect(page.locator('details')).toHaveCount(4)
      for (const item of await page.locator('details').all()) {
        await item.locator('summary').click()
        await expect(item.locator('table')).toBeVisible()
      }
      await expect(
        page.locator('details').last().getByRole('row').last(),
      ).toContainText('1350')
      await fits()
      await page
        .getByLabel(labels['business.language'])
        .selectOption(lang === 'en' ? 'zh' : 'en')
      await expect(page.locator('html')).toHaveAttribute(
        'lang',
        lang === 'en' ? 'zh-CN' : 'en',
      )
      await page
        .getByRole('link', { name: (lang === 'en' ? zh : en)['demo.restart'] })
        .click()
      await expect(page.locator('#sellAmount')).toBeVisible()
      expect(unexpected).toEqual([])
    },
  )
}
