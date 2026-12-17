/**
 * The ONE production QR code for SABROSO Lounge: it opens the homepage, which links to the
 * menu, loyalty card, Google review, WhatsApp, location and socials.
 *
 *   npm run qr -- --url https://sabroso-lounge.pages.dev
 *
 * Creates, in ./qr :
 *   sabroso-qr-main.png / .svg              the bare code (2400 px PNG / vector SVG), black on white
 *   print/sabroso-qr-card.pdf               print-shop file: A6 card (105 × 148 mm) + 3 mm bleed on every
 *                                           side (page 111 × 154 mm), vector QR, fonts embedded
 *   print/sabroso-qr-card.png               the same card at 300 dpi, trimmed to A6 (1240 × 1748 px)
 *   print/sabroso-qr-card-A4-4up.pdf        4 cards on one A4 page with cut lines (home / office printers)
 *   manifest.json                           what the code opens + when it was made
 *
 * The card is Arabic + English. Arabic needs real text shaping, so the card is laid out in
 * HTML and printed by the installed Chrome / Edge in headless mode.
 *
 * Error correction H (≈30 % damage tolerance) and the standard 4-module white quiet zone.
 * Localhost, IP addresses, preview URLs and http:// URLs are refused for production codes.
 * Always run `npm run test:qr` afterwards.
 */
import QRCode from 'qrcode'
import sharp from 'sharp'
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { sitePaths } from '../src/config/links.ts'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`)
  return i > -1 ? process.argv[i + 1] : fallback
}

const rawUrl = arg('url', process.env.SITE_URL)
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
const code = { name: 'main', url: `${base}${sitePaths.home}` }
const QUIET = 4 // modules of white margin on every side (ISO/IEC 18004 minimum)

function qrParts(text) {
  const qr = QRCode.create(text, { errorCorrectionLevel: 'H' })
  const n = qr.modules.size
  const d = []
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.modules.get(x, y)) d.push(`M${x} ${y}h1v1h-1z`)
  return { n, d: d.join('') }
}

function qrSvg(text) {
  const { n, d } = qrParts(text)
  const size = n + QUIET * 2
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size * 10}" height="${size * 10}" shape-rendering="crispEdges">
  <rect width="${size}" height="${size}" fill="#ffffff"/>
  <path transform="translate(${QUIET} ${QUIET})" fill="#000000" d="${d}"/>
</svg>
`
}

// ---------- Card (HTML → Chrome/Edge → PDF + PNG) ----------
const font = async (rel) => `data:font/woff2;base64,${(await readFile(path.join(root, 'node_modules/@fontsource-variable', rel))).toString('base64')}`
const fonts = {
  oswald: await font('oswald/files/oswald-latin-wght-normal.woff2'),
  manrope: await font('manrope/files/manrope-latin-wght-normal.woff2'),
  cairoAr: await font('cairo/files/cairo-arabic-wght-normal.woff2'),
  cairoLat: await font('cairo/files/cairo-latin-wght-normal.woff2'),
}
// Original logo (on black), only the empty margin trimmed away. The mark itself is untouched.
const logo = `data:image/png;base64,${(await sharp(path.join(root, 'assets-source/logo/logo-on-black-2000.png')).trim({ background: '#000000', threshold: 30 }).png().toBuffer()).toString('base64')}`

const icon = {
  menu: '<path d="M4 4h12a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3z"/><path d="M8 9h7M8 13h7"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><circle cx="7.5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="16.5" cy="12" r="1.6"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9l-5.4 2.9 1.1-6.1-4.5-4.3 6.1-.8z"/>',
}
const svgIcon = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`

/** One A6 card. `bleed` (mm) extends the black background past the trim edge. */
function cardHtml({ bleed }) {
  const { n, d } = qrParts(code.url)
  const size = n + QUIET * 2
  const label = code.url.replace(/^https?:\/\//, '').replace(/\/$/, '')
  const feature = (i, en, ar) => `<div class="f"><span class="i">${svgIcon(i)}</span><span class="en">${en}</span><span class="ar">${ar}</span></div>`
  return `<div class="card" style="padding:${bleed}mm">
  <div class="trim">
    <img class="logo" src="${logo}" alt="SABROSO Premium Coffee">
    <div class="scan"><span class="en">SCAN ME</span><span class="dot"></span><span class="ar">امسح الكود</span></div>
    <div class="qr"><svg viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="#fff"/><path transform="translate(${QUIET} ${QUIET})" fill="#000" d="${d}"/></svg></div>
    <div class="feats">
      ${feature(icon.menu, 'Menu', 'المنيو')}
      ${feature(icon.card, 'Loyalty card', 'بطاقة الولاء')}
      ${feature(icon.star, 'Rate us', 'قيّمنا')}
    </div>
    <p class="more">WhatsApp · Location · Instagram · TikTok · Facebook</p>
    <p class="url">${label}</p>
  </div>
</div>`
}

function pageHtml(body, { pageW, pageH }) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Oswald; src: url(${fonts.oswald}) format('woff2'); font-weight: 200 700; }
@font-face { font-family: Manrope; src: url(${fonts.manrope}) format('woff2'); font-weight: 200 800; }
@font-face { font-family: Cairo; src: url(${fonts.cairoAr}) format('woff2'); font-weight: 200 1000; unicode-range: U+0600-06FF, U+0750-077F, U+FB50-FDFF, U+FE70-FEFF; }
@font-face { font-family: Cairo; src: url(${fonts.cairoLat}) format('woff2'); font-weight: 200 1000; unicode-range: U+0000-00FF; }
@page { size: ${pageW}mm ${pageH}mm; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: ${pageW}mm; height: ${pageH}mm; print-color-adjust: exact; -webkit-print-color-adjust: exact; background: #fff; }
.card { background: #000; color: #fff; width: fit-content; }
.trim { width: 105mm; height: 148mm; display: flex; flex-direction: column; align-items: center; padding: 7mm 7mm 5.5mm; font-family: Manrope, sans-serif;
  background: radial-gradient(70mm 55mm at 50% 0%, rgba(200,20,30,.28), transparent 70%), #000; }
.logo { width: 31mm; height: auto; display: block; mix-blend-mode: lighten; } /* the logo's own black background melts into the card */
.scan { margin-top: 3.6mm; display: flex; align-items: center; gap: 3mm; }
.scan .en { font-family: Oswald, sans-serif; font-weight: 600; font-size: 15pt; letter-spacing: .22em; }
.scan .ar { font-family: Cairo, sans-serif; font-weight: 800; font-size: 15pt; line-height: 1; }
.dot { width: 1.6mm; height: 1.6mm; border-radius: 50%; background: #e0242e; }
.qr { margin-top: 2.8mm; width: 56mm; height: 56mm; background: #fff; border-radius: 4mm; padding: 1.5mm; box-shadow: 0 0 0 .6mm #c8141e; }
.qr svg { width: 100%; height: 100%; display: block; }
.feats { margin-top: 4.6mm; width: 100%; display: flex; gap: 2.2mm; }
.f { flex: 1; display: flex; flex-direction: column; align-items: center; gap: .6mm; border: .3mm solid #3a3a3e; border-radius: 3mm; padding: 2.2mm 1mm 1.8mm; background: #121214; }
.f .i { width: 6.5mm; height: 6.5mm; color: #e0242e; }
.f .i svg { width: 100%; height: 100%; }
.f .en { font-family: Oswald, sans-serif; font-weight: 500; font-size: 8.6pt; letter-spacing: .06em; text-transform: uppercase; }
.f .ar { font-family: Cairo, sans-serif; font-weight: 700; font-size: 9pt; line-height: 1.1; color: #e6e6e6; }
.more { margin-top: 2.6mm; font-size: 6.6pt; color: #a8a8ad; letter-spacing: .02em; }
.url { margin-top: auto; font-size: 7.4pt; font-weight: 700; color: #fff; letter-spacing: .04em; }
.sheet { width: ${pageW}mm; height: ${pageH}mm; display: grid; grid-template-columns: repeat(2, 99.75mm); grid-auto-rows: 140.6mm; gap: 5mm; justify-content: center; align-content: center; }
.sheet .cell { width: 99.75mm; height: 140.6mm; overflow: hidden; outline: .2mm dashed #999; }
.sheet .card { transform: scale(.95); transform-origin: 0 0; }
</style></head><body>${body}</body></html>`
}

function findBrowser() {
  const c = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].filter(Boolean)
  const found = c.find((p) => existsSync(p))
  if (!found) throw new Error('Chrome or Edge is needed to print the card (set CHROME_PATH).')
  return found
}

const browser = findBrowser()
const tmp = await mkdtemp(path.join(os.tmpdir(), 'sabroso-qr-'))
function headless(htmlFile, args) {
  execFileSync(browser, ['--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars', `--user-data-dir=${path.join(tmp, 'profile')}`, '--virtual-time-budget=4000', ...args, pathToFileURL(htmlFile).href], { stdio: 'ignore', timeout: 120000 })
}

await rm(outDir, { recursive: true, force: true })
await mkdir(path.join(outDir, 'print'), { recursive: true })

// Bare code
const svg = qrSvg(code.url)
await writeFile(path.join(outDir, `sabroso-qr-${code.name}.svg`), svg)
await sharp(Buffer.from(svg), { density: 300 }).resize(2400, 2400, { kernel: 'nearest' }).flatten({ background: '#ffffff' }).png().withMetadata({ density: 300 }).toFile(path.join(outDir, `sabroso-qr-${code.name}.png`))

// Print-shop PDF: A6 + 3 mm bleed
const BLEED = 3
const cardPage = path.join(tmp, 'card.html')
await writeFile(cardPage, pageHtml(cardHtml({ bleed: BLEED }), { pageW: 105 + BLEED * 2, pageH: 148 + BLEED * 2 }))
headless(cardPage, ['--no-pdf-header-footer', `--print-to-pdf=${path.join(outDir, 'print', 'sabroso-qr-card.pdf')}`])

// PNG at 300 dpi, trimmed to A6: render the bleed page at 300 dpi and cut the bleed off.
const DPI = 300
const mmPx = (mm) => Math.round((mm / 25.4) * DPI)
const cssW = Math.round(((105 + BLEED * 2) / 25.4) * 96)
const cssH = Math.round(((148 + BLEED * 2) / 25.4) * 96)
const shot = path.join(tmp, 'card.png')
headless(cardPage, [`--window-size=${cssW},${cssH}`, `--force-device-scale-factor=${DPI / 96}`, `--screenshot=${shot}`])
await sharp(shot)
  .extract({ left: mmPx(BLEED), top: mmPx(BLEED), width: mmPx(105), height: mmPx(148) })
  .png()
  .withMetadata({ density: DPI })
  .toFile(path.join(outDir, 'print', 'sabroso-qr-card.png'))

// A4 sheet, 4 cards at 95 % with dashed cut lines
const sheetPage = path.join(tmp, 'sheet.html')
const cell = `<div class="cell">${cardHtml({ bleed: 0 })}</div>`
await writeFile(sheetPage, pageHtml(`<div class="sheet">${cell.repeat(4)}</div>`, { pageW: 210, pageH: 297 }))
headless(sheetPage, ['--no-pdf-header-footer', `--print-to-pdf=${path.join(outDir, 'print', 'sabroso-qr-card-A4-4up.pdf')}`])

await rm(tmp, { recursive: true, force: true })

await writeFile(
  path.join(outDir, 'manifest.json'),
  JSON.stringify({ generatedAt: new Date().toISOString(), site: base, errorCorrection: 'H', quietZoneModules: QUIET, testOnly: isTemporary, codes: [{ name: code.name, url: code.url, card: 'print/sabroso-qr-card.png' }] }, null, 2) + '\n',
)
console.log(`✓ ${code.name}  ${code.url}`)
console.log(`\nSaved to ${path.relative(root, outDir) || '.'}${isTemporary ? '  (TEST ONLY – not for print)' : ''}`)
console.log('Next: npm run test:qr')
