import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import zh from '../src/locales/zh_CN.json' with { type: 'json' }
import en from '../src/locales/en_CA.json' with { type: 'json' }

test.beforeEach(async ({ page, baseURL }) => {
  const unexpected: string[] = []
  page.on('pageerror', (err) => unexpected.push(err.message))
  page.on('websocket', (socket) => unexpected.push(socket.url()))
  page.on('response', (res) => {
    if (res.status() >= 400) unexpected.push(res.url())
  })
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url())
    if (
      url.origin !== new URL(baseURL!).origin ||
      !url.pathname.startsWith('/miracle-pace-demo/') ||
      url.pathname.includes('/v2/')
    ) {
      unexpected.push(url.href)
      return route.abort()
    }
    return route.continue()
  })
  await page.exposeFunction('readUnexpectedRequests', () => unexpected)
})
test.afterEach(async ({ page }) => {
  expect(await page.evaluate('window.readUnexpectedRequests()')).toEqual([])
})
const nav = (page: Page, name: string) =>
  page
    .getByRole('navigation', { name: zh['business.navigation'] })
    .getByRole('link', { name, exact: true })
async function csv(page: Page, key: 'orders' | 'trial-balance') {
  const downloadEvent = page.waitForEvent('download')
  await page.getByRole('link', { name: zh['business.csv.' + key] }).click()
  const downloaded = await downloadEvent
  expect(downloaded.suggestedFilename()).toBe('MP-1042-' + key + '.csv')
  return readFile((await downloaded.path())!, 'utf8')
}
test('customer navigation opens overview and the order directory preserves lookup and browser history', async ({
  page,
  isMobile,
}) => {
  await page.goto('./?lang=zh')
  if (isMobile)
    await page.getByRole('button', { name: zh['menu.label'] }).click()
  await page.getByRole('link', { name: '产品体验', exact: true }).click()
  await page.getByRole('link', { name: /商务工作台/ }).click()
  await expect(nav(page, zh['business.section.dashboard'])).toHaveAttribute(
    'aria-current',
    'page',
  )
  await expect(
    page.getByRole('cell', { name: '1.3635', exact: true }),
  ).toBeVisible()
  await nav(page, zh['business.section.trades']).click()
  const search = page.getByRole('searchbox')
  await search.fill('MP-unknown')
  await search.press('Enter')
  await expect(page.getByText(zh['business.empty'])).toBeVisible()
  await page.getByLabel(zh['business.language']).selectOption('en')
  await expect(search).toHaveValue('MP-unknown')
  await search.fill('mp-1042')
  await search.press('Enter')
  await page
    .getByRole('link', { name: en['business.view'], exact: true })
    .click()
  await expect(page.locator('#order')).toContainText('MP-1042')
  const detailUrl = page.url()
  await page.goBack()
  await expect(search).toHaveValue('mp-1042')
  await page.goto(detailUrl.replace('MP-1042', 'MP-404'))
  await expect(
    page.getByRole('heading', { name: en['business.empty'] }),
  ).toBeVisible()
})
test('finance totals reconcile by currency, exports reflect the ledger and pricing stays separate from the order', async ({
  page,
}) => {
  await page.goto('./settlement.html?section=mock-reconciliation&lang=zh')
  const body = page.locator('tbody')
  await expect(body.getByRole('row').first().getByRole('cell')).toHaveText([
    'MP-1042',
    'CAD',
    '136350',
    '135000',
    '1350',
    '1350',
    '0',
    zh['business.view'],
  ])
  await expect(body.getByRole('row').last().getByRole('cell')).toHaveText([
    'MP-1042',
    'USD',
    '100000',
    '100000',
    '0',
    '0',
    '0',
    zh['business.view'],
  ])
  await nav(page, zh['business.section.exceptions']).click()
  await expect(page.getByRole('link', { name: '-5.00 CAD' })).toBeVisible()
  await expect(
    page.getByRole('heading', { name: '订单分录核查' }),
  ).toBeVisible()
  await nav(page, zh['business.section.reports']).click()
  const trial = await csv(page, 'trial-balance')
  expect(trial).toContain('"CAD","TOTAL","0","409050","409050","1350","1350"')
  expect(trial).toContain('"USD","TOTAL","0","300000","300000","0","0"')
  await nav(page, zh['business.section.orders']).click()
  const orders = await csv(page, 'orders')
  expect(orders).toContain(
    '"MP-1042","CAD","136350","135000","1350","1350","0","1350"',
  )
  expect(orders).toContain('"MP-1042","USD","100000","100000","0","0","0","0"')
  await nav(page, zh['business.section.pricing']).click()
  const calc = page.getByRole('button', { name: zh['business.calculate'] })
  await calc.click()
  await expect(page.locator('[aria-live] dd')).toHaveText([
    '100000',
    '135000',
    '1350',
    '136350',
  ])
  await page.getByRole('textbox').fill('6750')
  await calc.click()
  await expect(page.locator('[aria-live] dd')).toHaveText([
    '5000',
    '6750',
    '68',
    '6818',
  ])
  await page.reload()
  await expect(page.getByRole('textbox')).toHaveValue('6750')
  await page.getByLabel(zh['business.language']).selectOption('en')
  await expect(page.locator('[aria-live] dd')).toHaveText([
    '5000',
    '6750',
    '68',
    '6818',
  ])
  await page.getByLabel(en['business.language']).selectOption('zh')
  await nav(page, zh['business.section.income']).click()
  await expect(body.getByRole('cell')).toHaveText([
    'MP-1042',
    'CAD',
    '1350',
    zh['business.view'],
  ])
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true)
})
test('identity review requires a reason and confirmation, persists per tab, and can replay both outcomes', async ({
  page,
  context,
}) => {
  await page.goto('./settlement.html?section=kyc&lang=zh')
  const queueUrl = page.url()
  await page
    .getByRole('link', { name: zh['business.view'], exact: true })
    .click()
  await page.getByRole('button', { name: zh['business.preview'] }).click()
  await expect(page.getByRole('figure')).toContainText('Morgan Sample')
  await page
    .getByRole('button', { name: zh['business.approve'], exact: true })
    .click()
  await expect(page.getByRole('group')).toHaveCount(0)
  await page.getByLabel(zh['business.reason.approve']).fill('  SAMPLE_MATCH  ')
  await page
    .getByRole('button', { name: zh['business.approve'], exact: true })
    .click()
  await expect(page.getByRole('group')).toContainText('SAMPLE_MATCH')
  await page.getByRole('button', { name: zh['business.cancel'] }).click()
  await page
    .getByRole('button', { name: zh['business.approve'], exact: true })
    .click()
  await page
    .getByRole('button', { name: zh['business.confirm'], exact: true })
    .click()
  await expect(page.locator('dl')).toContainText(zh['business.code.VERIFIED'])
  await page.reload()
  await page.getByLabel(zh['business.language']).selectOption('en')
  await expect(page.locator('dl')).toContainText(en['business.code.VERIFIED'])
  await expect(
    page.getByRole('cell', { name: 'SAMPLE_MATCH', exact: true }),
  ).toBeVisible()
  await page.getByRole('link', { name: en['business.backKyc'] }).click()
  await expect(page.getByText(en['business.empty'])).toBeVisible()
  const freshTab = await context.newPage()
  await freshTab.goto(queueUrl)
  await expect(
    freshTab.getByRole('cell', { name: zh['business.code.PENDING_REVIEW'] }),
  ).toBeVisible()
  await freshTab.close()
  await page
    .getByRole('link', { name: en['business.view'], exact: true })
    .click()
  await page.getByRole('button', { name: 'Reset review sample' }).click()
  await page.getByLabel(en['business.reason.reject']).fill('INCOMPLETE')
  await page
    .getByRole('button', { name: en['business.reject'], exact: true })
    .click()
  await page
    .getByRole('button', { name: en['business.confirm'], exact: true })
    .click()
  await expect(page.locator('dl')).toContainText(en['business.code.REJECTED'])
  await expect(
    page.getByRole('cell', { name: 'INCOMPLETE', exact: true }),
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: en['business.approve'], exact: true }),
  ).toHaveCount(0)
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true)
})
