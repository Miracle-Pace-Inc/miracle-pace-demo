import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import { legacyLinks } from './legacy-links'

export default defineConfig({
  base: './',
  appType: 'mpa',
  plugins: [tailwindcss(), legacyLinks()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: {
    license: { fileName: 'third-party-licenses.md' },
    rollupOptions: {
      input: [
        'index.html',
        'market.html',
        'quote.html',
        'settlement.html',
        'experience.html',
        'contactus.html',
        'terms-of-use.html',
        'privacy-policy.html',
      ],
    },
  },
})
