import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { brand } from './src/config/brand.ts'
import { googleLinks, socialLinks, sitePaths } from './src/config/links.ts'

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * - Fills <head> SEO / Open Graph / structured data from src/config.
 * - Emits static copies so /menu and /review work on ANY static host,
 *   even without SPA rewrite rules (important for printed QR codes):
 *     dist/menu/index.html   → the app, with menu title/description
 *     dist/review/index.html → instant redirect to the Google review page
 */
function sabrosoPages(siteUrl: string): Plugin {
  const abs = (p: string) => (siteUrl ? siteUrl.replace(/\/$/, '') + p : p)

  const head = (title: string, description: string, pathName: string) => {
    const tags = [
      `<title>${escapeHtml(title)}</title>`,
      `<meta name="description" content="${escapeHtml(description)}" />`,
      `<meta property="og:type" content="website" />`,
      `<meta property="og:site_name" content="${escapeHtml(brand.name)}" />`,
      `<meta property="og:title" content="${escapeHtml(title)}" />`,
      `<meta property="og:description" content="${escapeHtml(description)}" />`,
      `<meta property="og:image" content="${abs('/brand/og-image.jpg')}" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
    ]
    if (siteUrl) {
      tags.push(`<link rel="canonical" href="${abs(pathName)}" />`)
      tags.push(`<meta property="og:url" content="${abs(pathName)}" />`)
    }
    return tags.join('\n    ')
  }

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CafeOrCoffeeShop',
    name: brand.name,
    description: brand.subtitle,
    image: abs('/brand/og-image.jpg'),
    logo: abs('/icons/icon-512.png'),
    ...(siteUrl ? { url: abs('/'), hasMenu: abs(sitePaths.menu) } : {}),
    servesCuisine: ['Coffee', 'Bakery', 'Desserts', 'Pizza'],
    priceRange: 'EGP',
    sameAs: [socialLinks.instagram, socialLinks.tiktok, socialLinks.facebook, googleLinks.business],
  })

  return {
    name: 'sabroso-pages',
    transformIndexHtml(html) {
      return html
        .replace('<!--app-head-->', head(brand.seo.homeTitle, brand.seo.homeDescription, sitePaths.home))
        .replace('<!--app-jsonld-->', `<script type="application/ld+json">${jsonLd}</script>`)
    },
    writeBundle(options) {
      const dir = options.dir ?? 'dist'
      const html = readFileSync(join(dir, 'index.html'), 'utf8')
      const emit = (fileName: string, source: string) => {
        mkdirSync(dirname(join(dir, fileName)), { recursive: true })
        writeFileSync(join(dir, fileName), source)
      }

      const menuHtml = html.replace(
        head(brand.seo.homeTitle, brand.seo.homeDescription, sitePaths.home),
        head(brand.seo.menuTitle, brand.seo.menuDescription, sitePaths.menu),
      )
      if (menuHtml === html) this.error('could not create menu/index.html (head markers changed)')
      emit('menu/index.html', menuHtml)

      const target = escapeHtml(googleLinks.writeReview)
      const reviewHtml = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex" />
    <meta name="theme-color" content="#0a0a0b" />
    <title>Review ${escapeHtml(brand.name)} on Google</title>
    <meta http-equiv="refresh" content="0; url=${target}" />
    <link rel="canonical" href="${target}" />
    <script>window.location.replace(${JSON.stringify(googleLinks.writeReview)})</script>
    <style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0a0a0b;color:#f6f3ef;font:16px system-ui,sans-serif;text-align:center}a{color:#fff;background:#c8141e;padding:14px 22px;border-radius:999px;text-decoration:none;display:inline-block;margin-top:12px}</style>
  </head>
  <body>
    <main><p>Opening Google Reviews…</p><a href="${target}">Continue to Google</a></main>
  </body>
</html>
`
      emit('review/index.html', reviewHtml)
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // Public site address, e.g. https://sabroso-lounge.netlify.app or https://sabrosolounge.com
  // Used for canonical links and absolute social-share image URLs. Optional.
  const siteUrl = (env.SITE_URL || process.env.URL || '').trim()

  return {
    plugins: [react(), tailwindcss(), sabrosoPages(siteUrl)],
    build: {
      target: 'es2020',
      assetsInlineLimit: 2048,
    },
  }
})
