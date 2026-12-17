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
 *   print/sabroso-qr-<name>-card.pdf          the same card as a vector PDF (101.6 × 127 mm)
 *   print/sabroso-qr-all-cards-A4.pdf         all four cards on one A4 page with cut lines
 *   manifest.json                what each code opens + when it was made
 *
 * Codes:
 *   1 main     → <url>/
 *   2 menu     → <url>/menu
 *   3 reviews  → <url>/review  (redirects to the Google review form; change the target later in
 *                src/config/links.ts without reprinting). Use `--review direct` to encode the
 *                Google URL itself instead.
 *   4 loyalty  → <url>/loyalty (table QR: customers join the stamp card)
 *
 * Error correction H (≈30 % damage tolerance) and the standard 4-module white quiet zone.
 * Localhost, IP addresses and http:// URLs are refused for production codes.
 * Always run `npm run test:qr` afterwards.
 */
import QRCode from 'qrcode'
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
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
  /^[0-9a-f]{24}--/.test(host) || // Netlify per-deploy permalinks
  /^[0-9a-f]{8}\.[^.]+\.pages\.dev$/.test(host) // Cloudflare Pages per-deploy previews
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
  { name: 'loyalty', title: 'STAMP CARD', subtitle: '5 stamps = 1 free drink', url: `${base}${sitePaths.loyalty}` },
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

// ---------- Vector PDFs (print shops prefer these) ----------
const PX = 72 / 300 // card pixels are 300 dpi → PDF points
const CARD_W = 1200 * PX // 288 pt = 101.6 mm
const CARD_H = 1500 * PX // 360 pt = 127 mm
const hex = (h) => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255)

/** Draws one card (same layout as cardSvg) with its top-left corner at (left, top) in PDF points, scaled by k. */
function drawCard(page, fonts, code, left, top, k = 1) {
  const u = PX * k // card px → pt
  const X = (px) => left + px * u
  const Y = (px) => top - px * u // card y grows downwards, PDF y grows upwards
  const W = 1200
  page.drawRectangle({ x: X(0), y: Y(1500), width: W * u, height: 1500 * u, color: rgb(1, 1, 1) })
  page.drawRectangle({ x: X(W / 2 - 60), y: Y(80), width: 120 * u, height: 10 * u, color: hex('#c8141e') })

  // Title, letter-spaced like the PNG card.
  const size = 78 * u
  const spacing = 6 * u
  const chars = [...code.title]
  const widths = chars.map((c) => fonts.bold.widthOfTextAtSize(c, size))
  let x = X(W / 2) - (widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1)) / 2
  chars.forEach((c, i) => {
    page.drawText(c, { x, y: Y(170), size, font: fonts.bold, color: hex('#0a0a0b') })
    x += widths[i] + spacing
  })

  // QR: one SVG path, so neighbouring modules print without hairline seams.
  const { n, path: d } = qrSvgParts(code.url)
  const qrBox = 960
  const m = (qrBox / (n + QUIET * 2)) * u
  page.drawSvgPath(d, { x: X((W - qrBox) / 2) + QUIET * m, y: Y(230) - QUIET * m, scale: m, color: rgb(0, 0, 0) })

  const centered = (text, font, px, yPx, color) => {
    const sz = px * u
    page.drawText(text, { x: X(W / 2) - font.widthOfTextAtSize(text, sz) / 2, y: Y(yPx), size: sz, font, color: hex(color) })
  }
  const label = code.url.replace(/^https?:\/\//, '')
  centered(code.subtitle, fonts.bold, 54, 230 + qrBox + 95, '#0a0a0b')
  centered(label.length > 60 ? label.slice(0, 57) + '...' : label, fonts.regular, 34, 230 + qrBox + 160, '#555555')
}

async function newPdf(title) {
  const doc = await PDFDocument.create()
  doc.setTitle(title)
  doc.setAuthor('SABROSO Lounge')
  doc.setCreator('sabroso-digital scripts/generate-qr.mjs')
  const fonts = { bold: await doc.embedFont(StandardFonts.HelveticaBold), regular: await doc.embedFont(StandardFonts.Helvetica) }
  return { doc, fonts }
}

for (const code of codes) {
  const { doc, fonts } = await newPdf(`SABROSO QR – ${code.title}`)
  const page = doc.addPage([CARD_W, CARD_H])
  drawCard(page, fonts, code, 0, CARD_H)
  await writeFile(path.join(outDir, 'print', `sabroso-qr-${code.name}-card.pdf`), await doc.save())
}

{
  // A4 sheet: 2 × 2 cards at 90 % (QR ≈ 73 mm wide), wide margins for home/office printers, dashed cut lines.
  const { doc, fonts } = await newPdf('SABROSO QR codes – A4 print sheet')
  const A4 = [595.28, 841.89]
  const page = doc.addPage(A4)
  const k = 0.9
  const cw = CARD_W * k
  const ch = CARD_H * k
  const gap = 14
  const top = A4[1] - (A4[1] - (ch * 2 + gap)) / 2
  const slots = [
    [(A4[0] - cw * 2 - gap) / 2, top],
    [(A4[0] + gap) / 2, top],
    [(A4[0] - cw * 2 - gap) / 2, top - ch - gap],
    [(A4[0] + gap) / 2, top - ch - gap],
  ]
  codes.forEach((code, i) => {
    const [x, y] = slots[i]
    drawCard(page, fonts, code, x, y, k)
    page.drawRectangle({ x, y: y - ch, width: cw, height: ch, borderColor: rgb(0.7, 0.7, 0.7), borderWidth: 0.5, borderDashArray: [4, 3] })
  })
  await writeFile(path.join(outDir, 'print', 'sabroso-qr-all-cards-A4.pdf'), await doc.save())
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
