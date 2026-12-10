import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'

test('old links keep their destination, query and fragment after refresh', async ({
  page,
}) => {
  for (const [route, file, heading] of [
    ['home', 'index.html', '美元与加元换汇'],
    ['buysell', 'market.html', '交易市场'],
    ['contactus', 'contactus.html', '联系我们'],
    ['privacy-policy', 'privacy-policy.html', 'Privacy Policy'],
    ['terms-of-use', 'terms-of-use.html', 'Terms of Service'],
    ['business-admin', 'settlement.html', '概览'],
  ]) {
    await page.goto('./' + route + '?lang=zh_CN&source=bookmark#content')
    await expect(
      page.getByRole('heading', { name: heading, exact: true }),
    ).toHaveCount(1)
    const url = new URL(page.url())
    expect(url.pathname.split('/').pop()).toBe(file)
    expect(url.searchParams.get('source')).toBe('bookmark')
    expect(url.hash).toBe('#content')
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN')
    await expect(
      page.getByRole('heading', { name: heading, exact: true }),
    ).toHaveCount(1)
  }
})

test('mobile drawer restores focus, dismisses on the backdrop and follows navigation', async ({
  page,
  isMobile,
}) => {
  await page.goto('./home/?lang=zh')
  const trigger = page.getByRole('button', { name: '菜单' })
  if (!isMobile) {
    await expect(trigger).toHaveCount(0)
    await expect(
      page.getByRole('link', { name: '产品体验', exact: true }),
    ).toBeVisible()
    return
  }
  await trigger.click()
  const drawer = page.getByRole('dialog', { name: '菜单' })
  await expect(drawer).toBeVisible()
  await expect(drawer.getByRole('link', { name: '首页' })).toHaveAttribute(
    'aria-current',
    'page',
  )
  await page.keyboard.press('Escape')
  await expect(drawer).toHaveCount(0)
  await expect(trigger).toBeFocused()
  await trigger.click()
  await expect(drawer).toBeVisible()
  await page.touchscreen.tap(10, 360)
  await expect(drawer).toHaveCount(0)
  await trigger.click()
  await drawer.getByRole('link', { name: '产品体验' }).click()
  await expect(page.getByRole('heading', { name: '产品体验' })).toBeVisible()
  await expect(drawer).toHaveCount(0)
})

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
      await (isMobile ? page.getByRole('dialog') : page.locator('header nav'))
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
      await expect(page.locator('#email-contact')).toContainText(
        lang === 'zh' ? '请通过电子邮件联系我们' : 'Contact us by email',
      )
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
        if (file === 'terms-of-service') {
          await page
            .getByRole('complementary')
            .getByRole('link', {
              name:
                lang === 'zh' ? '查看联系邮箱' : 'View contact email addresses',
            })
            .click()
          await expect(page.locator('#email-contact')).toBeVisible()
          await page.goBack()
        }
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
