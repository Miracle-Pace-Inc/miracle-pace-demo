# Miracle Pace

Miracle Pace Inc.’s English and Chinese website presents USD/CAD exchange, company contact information and published policy documents. Its interactive product walkthrough follows order **MP-1042** from quote to settlement and statement review.

Miracle Pace Inc. 的中英文网站提供美元与加元换汇产品介绍、联系方式及政策文档。产品体验沿 **MP-1042** 从报价、成交走到结算与账单复核。

| Page / 页面 | Entry / 入口 |
| --- | --- |
| Home / 首页 | `index.html` |
| Product experience / 产品体验 | `experience.html` |
| Exchange market and quote / 市场与报价 | `market.html`, `quote.html` |
| Business workspace / 商务工作台 | `settlement.html?section=dashboard` |
| Contact Us / 联系我们 | `contactus.html` |
| Terms and privacy / 条款与隐私 | `terms-of-use.html`, `privacy-policy.html` |

The original links `home`, `buysell`, `contactus`, `privacy-policy`, `terms-of-use` and `business-admin` resolve from static directory indexes under the site root. Bookmarked queries and anchors are carried forward. For example, `business-admin?section=trade&tradeId=1042&lang=zh_CN#quote` opens the archived order quote.

旧站的上述六个入口通过站点下的静态目录首页跳转，并保留查询条件和页内定位。例如，`business-admin?section=trade&tradeId=1042&lang=zh_CN#quote` 可直接打开 MP-1042 的中文报价。沿双方资金流可查看四笔通道操作，再从接单方加元付款进入账单差额、凭证和复核结论。

The language selector preserves the current page. Policy pages present the original English documents dated October 2026. Contact links open the visitor’s email application.

切换语言会保留当前页面。政策页展示标注为 2026 年 10 月的英文原文。联系页可打开访客的邮件应用，也可复制邮箱地址。

Confirming the accepter’s quote marks MP-1042 as completed for the current tab. The market then shows the receipt. **Restart walkthrough** reopens the offer and keeps any statement review notes.

在接单方报价页确认后，当前标签页会记住 MP-1042 已成交，返回市场可查看成交回执。点击「重新体验」可再次查看挂单，已填写的账单复核结论仍可查阅。

## Local development / 本地开发

Use Node.js 22.12+ or 24 with npm. / 使用 Node.js 22.12+ 或 24 及 npm。

```sh
npm ci
npm run dev
```

## Build and verify / 构建与验证

```sh
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

The browser suite serves the production build under `/miracle-pace-demo/` and covers desktop and mobile navigation, order accounting, review and static file access. To use installed Chrome set `PLAYWRIGHT_CHANNEL=chrome`. To test a running static host set `DEMO_STATIC_URL` to its site directory URL with a trailing slash.

浏览器测试在 `/miracle-pace-demo/` 子路径下验证桌面和手机导航、订单账务、复核及静态资源访问。可设置 `PLAYWRIGHT_CHANNEL=chrome` 使用已安装的 Chrome，或设置 `DEMO_STATIC_URL` 指向末尾带斜杠的静态站点目录。

## Static hosting / 静态托管

Serve `dist/` directly from a static file host. Pull requests run the build and browser tests. When GitHub Pages uses Actions, manually run **Publish site to Pages** on the default branch to deploy that directory. All page assets use relative paths. Fonts and flag images are bundled locally.

可将 `dist/` 直接放在静态文件服务器上。拉取请求会运行构建和浏览器测试。在 GitHub Pages 选择 Actions 作为发布源后，可在默认分支手动运行 **Publish site to Pages** 工作流。页面通过相对路径加载资源，字体和国旗图片均随站提供。

The walkthrough reads a fictional order and a separate synthetic CAD statement. Amounts are stored as integer cents. Chart points are illustrative. Case reviews are stored in the current tab’s session storage. No service credentials are required.

产品体验使用一笔虚构订单及一份独立的加元样例账单。金额按整数分保存，图表展示示例数据。复核记录写入当前标签页的会话存储。运行站点无需服务端凭证。

Rubik is distributed with its license in `public/Rubik-LICENSE.txt`. The Canadian and US flag images accompany the currency selector (FlagCDN). The build includes third-party package notices in `dist/third-party-licenses.md`.

Rubik 字体的许可随附于 `public/Rubik-LICENSE.txt`。币种选择器使用加拿大和美国国旗图片（FlagCDN）。构建产物中的 `third-party-licenses.md` 收录第三方依赖许可。
