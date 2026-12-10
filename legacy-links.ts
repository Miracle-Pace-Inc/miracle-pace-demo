import type { Plugin } from 'vite'

const destinations = {
  home: 'index.html',
  buysell: 'market.html',
  contactus: 'contactus.html',
  'privacy-policy': 'privacy-policy.html',
  'terms-of-use': 'terms-of-use.html',
  'business-admin': 'settlement.html',
}

// A directory index works on ordinary static hosts, including project subpaths.
// Build the destination from the current URL so the query and fragment survive.
function redirectPage(route: string, file: string) {
  const businessDefaults =
    route === 'business-admin'
      ? `
  if (!url.searchParams.has('section')) {
    url.searchParams.set('section', url.searchParams.has('tradeId') ? 'trade' : 'dashboard')
  }
  if (url.searchParams.get('tradeId') === '1042') url.searchParams.set('tradeId', 'MP-1042')
`
      : ''
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Miracle Pace</title>
<script>
  const url = new URL(location.href)
  url.pathname = url.pathname.slice(0, url.pathname.lastIndexOf('/${route}')) + '/${file}'
  ${businessDefaults}
  location.replace(url.href)
</script></head><body><a href="../${file}">Miracle Pace</a></body></html>`
}

export function legacyLinks(): Plugin {
  const pages = new Map(
    Object.entries(destinations).map(
      ([route, file]) => [route, redirectPage(route, file)] as const,
    ),
  )
  return {
    name: 'legacy-page-links',
    generateBundle() {
      for (const [route, source] of pages) {
        this.emitFile({
          type: 'asset',
          fileName: route + '/index.html',
          source,
        })
      }
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = (req.url ?? '').split('?')[0]
        const base = server.config.base
        const route = path.slice(base.length).replace(/\/(?:index\.html)?$/, '')
        const html = path.startsWith(base) && pages.get(route)
        if (!html) return next()
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        res.end(html)
      })
    },
    configurePreviewServer(server) {
      // Vite preview does not resolve directory indexes on paths without a slash.
      server.middlewares.use((req, _res, next) => {
        const url = req.url ?? ''
        const path = url.split('?')[0]
        const base = server.config.base
        if (path.startsWith(base) && pages.has(path.slice(base.length))) {
          req.url = path + '/index.html' + url.slice(path.length)
        }
        next()
      })
    },
  }
}
