/**
 * Production QR codes for SABROSO Lounge.
 *
 *   npm run qr -- --url https://your-final-domain.com
 *   npm run qr -- --url https://your-final-domain.com --review direct
 *
 * Creates, in ./qr :
 *   sabroso-qr-<name>.png        2400 × 2400 px, black on white (screens, social, large print)
 *   sabroso-qr-<name>.svg        vector, scales to any print size
 *   print/sabroso-qr-<name>-card.svg / .png   labelled card (1200 × 1500 px, 300 dpi ≈ 10 × 12.7 cm)
 *   manifest.json                what each code opens + when it was made
 *
 * Codes:
 *   1 main     → <url>/
 *   2 menu     → <url>/menu
 *   3 reviews  → <url>/review  (redirects to the Google review form; change the target later in
 *                src/config/links.ts without reprinting). Use `--review direct` to encode the
 *                Google URL itself instead.
 *
 * Error correction H (≈30 % damage tolerance) and the standard 4-module white quiet zone.
 * Localhost, IP addresses and http:// URLs are refused for production codes.
 * Always run `npm run test:qr` afterwards.
 */
import QRCode from 'qrcode'
import sharp from 'sharp'
import { mkdir, writeFile, rm } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { googleLinks, sitePaths } from '../src/config/links.ts'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`)
  return i > -1 ? process.argv[i + 1] : fallback
}

const rawUrl = arg('url', process.env.SITE_URL)
const reviewMode = arg('review', 'redirect')
const outDir = path.resolve(root, arg('out', 'qr'))
const allowTest = process.argv.includes('--allow-test-url')

if (!rawUrl) {
  console.error('Missing site URL.  Usage: npm run qr -- --url https://your-domain.com')
  process.exit(1)
}

let site
try {
  site = new URL(rawUrl)
} catch {
  console.error(`Not a valid URL: ${rawUrl}`)
  process.exit(1)
}
const host = site.hostname
const isTemporary =
  site.protocol !== 'https:' ||
  host === 'localhost' ||
  host.endsWith('.localhost') ||
  host.endsWith('.local') ||
  /^\d{1,3}(\.\d{1,3}){3}$/.test(host) ||
  host.includes('[') ||
  /-[a-z0-9]{9}-[a-z0-9-]+\.vercel\.app$/.test(host) || // Vercel per-deploy preview URLs
  /^deploy-preview-\d+--/.test(host) || // Netlify deploy previews
  /^[0-9a-f]{24}--/.test(host) // Netlify per-deploy permalinks
if (isTemporary && !allowTest) {
  console.error(`Refusing to create production QR codes for a temporary/local address: ${site.origin}`)
  console.error('Use the final https:// domain (production URL), not localhost or a preview link.')
  process.exit(1)
}

const base = site.origin + site.pathname.replace(/\/$/, '')
const codes = [
  { name: 'main', title: 'SABROSO LOUNGE', subtitle: 'Scan for our links', url: `${base}${sitePaths.home}` },
  { name: 'menu', title: 'DIGITAL MENU', subtitle: 'Scan to view our menu', url: `${base}${sitePaths.menu}` },
  {
    name: 'reviews',
    title: 'GOOGLE REVIEWS',
    subtitle: 'Scan to rate your visit',
    url: reviewMode === 'direct' ? googleLinks.writeReview : `${base}${sitePaths.review}`,
  },
]

/** Builds a crisp SVG path (one square per dark module) from the QR matrix. */
function qrSvgParts(text) {
  const qr = QRCode.create(text, { errorCorrectionLevel: 'H' })
  const n = qr.modules.size
  const d = []
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (qr.modules.get(x, y)) d.push(`M${x} ${y}h1v1h-1z`)
    }
  }
  return { n, path: d.join('') }
}

const QUIET = 4 // modules of white margin on every side (ISO/IEC 18004 minimum)

function qrSvg(text) {
  const { n, path: d } = qrSvgParts(text)
  const size = n + QUIET * 2
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size * 10}" height="${size * 10}" shape-rendering="crispEdges">
  <rect width="${size}" height="${size}" fill="#ffffff"/>
  <path transform="translate(${QUIET} ${QUIET})" fill="#000000" d="${d}"/>
</svg>
`
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

function cardSvg(code) {
  const { n, path: d } = qrSvgParts(code.url)
  const W = 1200
  const H = 1500
  const qrBox = 960 // includes quiet zone
  const scale = qrBox / (n + QUIET * 2)
  const x0 = (W - qrBox) / 2
  const y0 = 230
  const label = code.url.replace(/^https?:\/\//, '')
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#ffffff"/>
  <rect x="${W / 2 - 60}" y="70" width="120" height="10" rx="5" fill="#c8141e"/>
  <text x="${W / 2}" y="170" text-anchor="middle" font-family="Oswald, 'Arial Narrow', Arial, sans-serif" font-weight="700" font-size="78" letter-spacing="6" fill="#0a0a0b">${esc(code.title)}</text>
  <g transform="translate(${x0} ${y0}) scale(${scale})" shape-rendering="crispEdges">
    <path transform="translate(${QUIET} ${QUIET})" fill="#000000" d="${d}"/>
  </g>
  <text x="${W / 2}" y="${y0 + qrBox + 95}" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="54" fill="#0a0a0b">${esc(code.subtitle)}</text>
  <text x="${W / 2}" y="${y0 + qrBox + 160}" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" fill="#555555">${esc(label.length > 60 ? label.slice(0, 57) + '…' : label)}</text>
</svg>
`
}

await rm(outDir, { recursive: true, force: true })
await mkdir(path.join(outDir, 'print'), { recursive: true })

for (const code of codes) {
  const svg = qrSvg(code.url)
  await writeFile(path.join(outDir, `sabroso-qr-${code.name}.svg`), svg)
  await sharp(Buffer.from(svg), { density: 300 })
    .resize(2400, 2400, { kernel: 'nearest' })
    .flatten({ background: '#ffffff' })
    .png()
    .withMetadata({ density: 300 })
    .toFile(path.join(outDir, `sabroso-qr-${code.name}.png`))

  const card = cardSvg(code)
  await writeFile(path.join(outDir, 'print', `sabroso-qr-${code.name}-card.svg`), card)
  await sharp(Buffer.from(card), { density: 72 })
    .flatten({ background: '#ffffff' })
    .png()
    .withMetadata({ density: 300 })
    .toFile(path.join(outDir, 'print', `sabroso-qr-${code.name}-card.png`))
  console.log(`✓ ${code.name.padEnd(8)} ${code.url}`)
}

await writeFile(
  path.join(outDir, 'manifest.json'),
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      site: base,
      errorCorrection: 'H',
      quietZoneModules: QUIET,
      testOnly: isTemporary,
      codes: codes.map(({ name, url }) => ({ name, url })),
    },
    null,
    2,
  ) + '\n',
)
console.log(`\nSaved to ${path.relative(root, outDir) || '.'}${isTemporary ? '  (TEST ONLY – not for print)' : ''}`)
console.log('Next: npm run test:qr')
