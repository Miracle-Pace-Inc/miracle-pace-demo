import { test, expect } from '@playwright/test'
import en from '../src/locales/en_CA.json' with { type: 'json' }
import zh from '../src/locales/zh_CN.json' with { type: 'json' }

for (const [lang, labels] of [
  ['en', en],
  ['zh', zh],
] as const) {
  test(
    'original Market, Home, purchase dialog and workspace in ' + lang,
    async ({ page, context, baseURL }) => {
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
      await expect(page.getByText('13.50 CAD', { exact: true })).toBeVisible()
      await expect(
        page.getByText('1350.00 CAD', { exact: true }).first(),
      ).toBeVisible()
      await fits()
      await page
        .getByRole('button', { name: labels['demo.viewOffer'] })
        .first()
        .click()
      const dialog = page.getByRole('alertdialog')
      await expect(dialog).toHaveAccessibleName(
        labels['buy.post.label'] + ' · MP-1042',
      )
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
      await expect(
        page.getByRole('button', { name: labels['order.restart'] }),
      ).toBeVisible()
      await page.goBack()
      await expect(
        page.getByRole('button', { name: labels['buy.label'], exact: true }),
      ).toHaveCount(0)
      await expect(
        page.getByRole('button', { name: labels['order.restart'] }),
      ).toBeVisible()
      await page.goForward()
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
      const journals = page.locator('#accounting details')
      await expect(journals).toHaveCount(4)
      for (const item of await journals.all()) {
        await item.locator('summary').click()
        await expect(item.locator('table')).toBeVisible()
      }
      await expect(journals.last().getByRole('row').last()).toContainText(
        '1350',
      )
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
      const switched = lang === 'en' ? zh : en
      await expect(
        page.getByRole('heading', {
          name: 'MP-1042 · ' + switched['purchase.success.label'],
        }),
      ).toBeVisible()
      await expect(
        page.getByRole('button', { name: switched['demo.viewOffer'] }),
      ).toHaveCount(0)
      await expect(page.locator('main tbody').last()).toContainText('MP-1042')
      const independent = await context.newPage()
      await independent.goto('./market.html')
      await expect(
        independent.getByRole('button', { name: en['demo.viewOffer'] }).first(),
      ).toBeVisible()
      await independent.close()
      for (const entry of [
        'quote.html',
        'market.html?view=offers',
        'buysell',
      ]) {
        await page.goto('./' + entry)
        await expect(
          page.getByRole('button', { name: en['order.restart'] }),
        ).toBeVisible()
        await expect(
          page.getByRole('button', { name: en['buy.label'], exact: true }),
        ).toHaveCount(0)
        await expect(page.getByRole('alertdialog')).toHaveCount(0)
      }
      await page.goBack()
      await page.getByRole('button', { name: en['order.restart'] }).click()
      await expect(page.locator('#sellAmount')).toBeVisible()
      await page.goto('./quote.html?accepted=1')
      await expect(page.getByRole('alertdialog')).toBeVisible()
      await page
        .getByRole('button', { name: en['confirm.purchase.label'] })
        .click()
      await expect(
        page.getByRole('heading', {
          name: 'MP-1042 · ' + en['purchase.success.label'],
        }),
      ).toBeVisible()
      expect(unexpected).toEqual([])
    },
  )
}

test('a failed local save keeps the order open and allows a retry', async ({
  page,
}) => {
  await page.goto('./quote.html?lang=zh')
  const confirm = page.getByRole('button', {
    name: zh['confirm.purchase.label'],
  })
  await confirm.waitFor()
  await page.evaluate(() => {
    const original = Storage.prototype.setItem
    Storage.prototype.setItem = function () {
      Storage.prototype.setItem = original
      throw new DOMException('Storage unavailable', 'QuotaExceededError')
    }
  })
  await confirm.click()
  await expect(page.getByRole('alert')).toContainText('无法保存成交状态')
  await page.reload()
  await confirm.click()
  await expect(
    page.getByRole('heading', { name: 'MP-1042 · 已成交' }),
  ).toBeVisible()
})
