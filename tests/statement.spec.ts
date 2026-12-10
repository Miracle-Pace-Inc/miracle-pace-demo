import { test, expect } from '@playwright/test'
import { readFile, readdir } from 'node:fs/promises'
import statement from '../src/business/statement.json' with { type: 'json' }

test('bookmark to the quote traces both parties and all four channel operations to the statement', async ({
  page,
  isMobile,
}) => {
  await page.goto(
    './business-admin?section=trade&tradeId=1042&lang=zh_CN#quote',
  )
  const quote = page.locator('#quote')
  await expect(quote.getByRole('row').nth(1).getByRole('cell')).toHaveText([
    '挂单方',
    '1,363.50 CAD',
    '1,000.00 USD',
    '1.3635',
  ])
  await expect(quote.getByRole('row').nth(2).getByRole('cell')).toHaveText([
    '接单方',
    '1,000.00 USD',
    '1,350.00 CAD',
    '1.3500',
  ])
  await quote.getByRole('link', { name: '双方资金流' }).click()
  const flows = page.locator('#funds-flows tbody tr')
  await expect(flows).toHaveCount(4)
  const checks = [
    ['挂单方', '入金', '1,363.50 CAD', 'poster-charge', 'FUNDING_POSTER'],
    ['接单方', '入金', '1,000.00 USD', 'buyer-charge', 'FUNDING_BUYER'],
    ['挂单方', '付款给客户', '1,000.00 USD', 'poster-payout', 'SETTLEMENT'],
    ['接单方', '付款给客户', '1,350.00 CAD', 'buyer-payout', 'SETTLEMENT'],
  ]
  for (const [i, [party, type, amount, leg, journal]] of checks.entries()) {
    const flow = flows.nth(i)
    await expect(flow.getByRole('cell')).toHaveText([
      party,
      type,
      amount,
      '查看通道操作',
    ])
    await flow.getByRole('link').click()
    const key = 'trade:MP-1042:payment:' + leg
    const operation = page.locator('#operations [id="' + key + '"]')
    await expect(operation).toBeFocused()
    await expect(operation).toContainText(amount)
    if (leg === 'buyer-payout') {
      await expect(operation).toContainText('1,345.00 CAD')
      if (isMobile) {
        const panel = page.locator('#operations')
        await panel.scrollIntoViewIfNeeded()
        await panel.evaluate((el) => el.scrollIntoView({ block: 'start' }))
        await expect(panel.locator('article').first()).toHaveAttribute(
          'id',
          key,
        )
        await expect(
          operation.getByRole('link', { name: '复核差额 · -5.00 CAD' }),
        ).toBeInViewport({ ratio: 1 })
        expect(
          await panel.evaluate((el) => el.scrollWidth <= el.clientWidth),
        ).toBe(true)
      }
      await operation
        .getByRole('link', { name: '复核差额 · -5.00 CAD' })
        .click()
      await page.getByRole('link', { name: '查看通道操作' }).click()
      await expect(operation).toBeFocused()
    }
    await operation.getByRole('link', { name: '查看凭证' }).click()
    const target = page.locator('#journal-' + journal)
    await expect(page).toHaveURL(new RegExp('#journal-' + journal + '$'))
    await expect(target).toHaveAttribute('open', '')
    await expect(target).toBeInViewport()
  }
  await page.getByRole('link', { name: '返回填写复核结论' }).click()
  await page
    .getByRole('textbox', { name: '复核说明' })
    .fill('已核对接单方付款与凭证，差额待确认。')
  await page.getByRole('button', { name: '保存复核结论' }).click()
  await page.reload()
  await expect(page.getByRole('status')).toContainText('已复核')
  await expect(page.locator('blockquote')).toContainText('差额待确认')
})

test('trace the statement shortfall to its payout and journal and save the review entirely in the tab', async ({
  page,
  context,
  baseURL,
}) => {
  // Only requests for real build artifacts are allowed, including the downloadable statement.
  const base = new URL(baseURL!)
  const artifacts = new Set(await readdir('dist', { recursive: true }))
  const unexpected: string[] = []
  await context.route('**/*', (route) => {
    const req = route.request()
    const u = new URL(req.url())
    if (
      req.method() !== 'GET' ||
      u.origin !== base.origin ||
      !u.pathname.startsWith(base.pathname) ||
      !artifacts.has(u.pathname.slice(base.pathname.length))
    ) {
      unexpected.push(req.method() + ' ' + u.href)
      return route.abort()
    }
    return route.continue()
  })
  page.on('pageerror', (e) => unexpected.push(e.message))
  page.on('websocket', (ws) => unexpected.push(ws.url()))
  page.on('response', (res) => {
    if (res.status() >= 400) unexpected.push(res.url())
  })

  await page.goto('./settlement.html?section=exceptions&lang=zh')
  await expect(
    page.getByRole('row').filter({ hasText: 'SYN-1042-02' }),
  ).toContainText('待复核')
  await page.getByRole('link', { name: '查看整份账单' }).click()
  const matching = page.getByRole('row').filter({ hasText: 'SYN-1042-01' })
  await expect(matching.getByRole('cell')).toHaveText([
    '0.00 CAD',
    '挂单方入金',
    '1,363.50 CAD',
    '1,363.50 CAD',
    'SYN-1042-01',
    '已匹配',
  ])
  const downloadEvent = page.waitForEvent('download')
  await page.getByRole('link', { name: '下载模拟账单' }).click()
  const download = await downloadEvent
  expect(download.suggestedFilename()).toBe('SYN-CAD-1042.json')
  expect(JSON.parse(await readFile((await download.path())!, 'utf8'))).toEqual(
    statement,
  )
  await page.getByRole('link', { name: '-5.00 CAD' }).click()
  const detailUrl = page.url()
  await expect(
    page.getByText('trade:MP-1042:payment:buyer-payout', { exact: true }),
  ).toBeVisible()
  await page.getByRole('link', { name: '查看结算凭证' }).click()
  await page.reload()
  const journal = page.locator('#journal-SETTLEMENT')
  await expect(journal).toHaveAttribute('open', '')
  await expect(
    journal.getByText(/trade:MP-1042:payment:buyer-payout/),
  ).toBeVisible()
  const highlighted = journal.locator('tbody tr.bg-amber-50')
  await expect(highlighted).toHaveCount(2)
  await expect(highlighted.nth(0).getByRole('cell')).toHaveText([
    '订单应付',
    'CAD',
    '借方',
    '135000',
  ])
  await expect(highlighted.nth(1).getByRole('cell')).toHaveText([
    '现金控制科目',
    'CAD',
    '贷方',
    '135000',
  ])
  await journal.getByRole('link', { name: '返回填写复核结论' }).click()
  const save = page.getByRole('button', { name: '保存复核结论' })
  const input = page.getByRole('textbox', { name: '复核说明' })
  await input.fill('   ')
  await expect(save).toBeDisabled()
  const note = '已对照 CAD 付款与结算凭证，账单少列 5.00 CAD，待通道核实。'
  await context.setOffline(true)
  await input.fill(note)
  await save.click()
  await expect(page.locator('blockquote')).toHaveText(note)
  await expect(page.getByRole('status')).toContainText('已复核')
  await context.setOffline(false)
  await page.reload()
  await expect(input).toHaveValue(note)
  await page.getByRole('combobox', { name: '语言' }).selectOption('en')
  await expect(page.getByRole('status')).toContainText('Reviewed')
  await expect(page.locator('blockquote')).toHaveText(note)
  await page.getByRole('link', { name: 'View full statement' }).click()
  const reviewed = page.getByRole('row').filter({ hasText: 'SYN-1042-02' })
  await expect(reviewed.getByRole('cell')).toHaveText([
    '-5.00 CAD',
    'Payout to accepter',
    '1,350.00 CAD',
    '1,345.00 CAD',
    'SYN-1042-02',
    'Reviewed',
  ])
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true)
  const newTab = await context.newPage()
  await newTab.goto(detailUrl)
  await expect(newTab.getByRole('status')).toContainText('待复核')
  await newTab.close()
  await page.goto(detailUrl.replace('SYN-1042-02', 'SYN-1042-01'))
  await expect(page.getByRole('heading', { name: '暂无记录' })).toBeVisible()
  expect(unexpected).toEqual([])
})

test('order receipt leads to the discrepancy and a storage failure preserves the note for retry', async ({
  page,
}) => {
  await page.goto('./settlement.html?lang=zh')
  await page.getByRole('link', { name: '通道账单差额 · -5.00 CAD' }).click()
  const input = page.getByRole('textbox', { name: '复核说明' })
  const save = page.getByRole('button', { name: '保存复核结论' })
  await input.fill('待通道复核')
  await page.evaluate(() => {
    const write = Storage.prototype.setItem
    Storage.prototype.setItem = function (...args) {
      Storage.prototype.setItem = write
      throw new DOMException('Storage unavailable', 'QuotaExceededError')
    }
  })
  await save.click()
  await expect(page.getByRole('alert')).toContainText('无法保存')
  await expect(input).toHaveValue('待通道复核')
  await expect(page.getByRole('status')).toContainText('待复核')
  await save.click()
  await expect(page.getByRole('alert')).toHaveCount(0)
  await expect(page.getByRole('status')).toContainText('已复核')
})
