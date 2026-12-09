const files = {
  home: 'index.html',
  experience: 'experience.html',
  market: 'market.html',
  offers: 'market.html',
  quote: 'quote.html',
  settlement: 'settlement.html',
  contact: 'contactus.html',
  terms: 'terms-of-use.html',
  privacy: 'privacy-policy.html',
} as const
export type Page = keyof typeof files
export type Language = 'en' | 'zh'
const params = new URLSearchParams(location.search)
export const language: Language = params.get('lang') === 'zh' ? 'zh' : 'en'
const file = location.pathname.split('/').pop()
const entry =
  (Object.keys(files) as Page[]).find((key) => files[key] === file) ?? 'home'
export const page: Page =
  entry === 'market' && params.get('view') === 'offers'
    ? 'offers'
    : entry === 'home' && params.get('view') === 'market'
      ? 'market'
      : entry
export const accepted = page === 'quote' && params.get('accepted') === '1'
export const tr = (en: string, zh: string) => (language === 'zh' ? zh : en)
export function href(target: Page, confirmed = false, lang = language) {
  const query = new URLSearchParams()
  if (lang === 'zh') query.set('lang', 'zh')
  if (target === 'offers') query.set('view', 'offers')
  if (target === 'quote' && confirmed) query.set('accepted', '1')
  return './' + files[target] + (query.size ? '?' + query.toString() : '')
}

export const businessMenu = [
  'dashboard',
  'trades',
  'exceptions',
  'reports',
  'orders',
  'income',
  'mock-reconciliation',
  'statements',
  'kyc',
  'pricing',
] as const
export type BusinessSection =
  | (typeof businessMenu)[number]
  | 'trade'
  | 'kyc-detail'
  | 'statement-entry'
export function businessHref(
  section: BusinessSection,
  filters: Record<string, string> = {},
) {
  const query = new URLSearchParams({ section, ...filters })
  if (language === 'zh') query.set('lang', language)
  return './settlement.html?' + query
}
export function languageHref(lang: Language) {
  const url = new URL(location.href)
  if (lang === 'en') url.searchParams.delete('lang')
  else url.searchParams.set('lang', lang)
  return url.pathname + url.search + url.hash
}
