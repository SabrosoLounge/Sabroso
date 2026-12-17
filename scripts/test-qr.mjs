/**
 * Decodes every generated QR image and checks it against qr/manifest.json.
 *
 *   npm run test:qr                 (checks ./qr)
 *   npm run test:qr -- --out qr-test
 *   npm run test:qr -- --online     (also requests each URL and reports the HTTP status)
 *
 * Tests the full-size PNGs, the print cards, and the cards shrunk to ~2 cm on a phone
 * screen, so codes that only scan at large sizes are caught.
 */
import jsQR from 'jsqr'
import sharp from 'sharp'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const i = process.argv.indexOf('--out')
const dir = path.resolve(root, i > -1 ? process.argv[i + 1] : 'qr')
const online = process.argv.includes('--online')

const manifest = JSON.parse(await readFile(path.join(dir, 'manifest.json'), 'utf8'))

async function decode(file, width) {
  let img = sharp(file).flatten({ background: '#ffffff' })
  if (width) img = img.resize({ width })
  const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  return jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data ?? null
}

let failed = 0
for (const code of manifest.codes) {
  const checks = [
    ['png 2400px', path.join(dir, `sabroso-qr-${code.name}.png`)],
    ['png at 240px', path.join(dir, `sabroso-qr-${code.name}.png`), 240],
    ['print card', path.join(dir, code.card ?? path.join('print', `sabroso-qr-${code.name}-card.png`))],
    ['print card at 300px', path.join(dir, code.card ?? path.join('print', `sabroso-qr-${code.name}-card.png`)), 300],
    ['svg (rasterised)', path.join(dir, `sabroso-qr-${code.name}.svg`), 600],
  ]
  for (const [label, file, width] of checks) {
    const got = await decode(file, width)
    const ok = got === code.url
    if (!ok) failed++
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${code.name.padEnd(8)} ${label.padEnd(20)} ${ok ? '' : `decoded: ${got}`}`)
  }
  if (online) {
    try {
      const res = await fetch(code.url, { redirect: 'manual' })
      console.log(`      ${code.name.padEnd(8)} HTTP ${res.status}${res.headers.get('location') ? ' → ' + res.headers.get('location') : ''}`)
      if (res.status >= 400) failed++
    } catch (e) {
      console.log(`FAIL  ${code.name.padEnd(8)} not reachable: ${e.message}`)
      failed++
    }
  }
}

console.log(failed ? `\n${failed} check(s) failed` : `\nAll QR codes decode to the expected URLs${manifest.testOnly ? ' (TEST URL – do not print)' : ''}.`)
process.exit(failed ? 1 : 0)
