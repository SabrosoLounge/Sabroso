/**
 * Builds web-ready brand assets and optimized photos from /assets-source.
 *
 *   npm run assets
 *
 * - The logo is only trimmed (surrounding black removed) and placed on black.
 *   The mark itself is never redrawn, recoloured or distorted.
 * - Photos are resized and converted to WebP for fast mobile loading.
 *
 * To add a new product photo: drop the original into assets-source/photos/,
 * add it to PHOTOS below, run `npm run assets`, then reference the output
 * file name in src/data/menu.ts (`image: 'my-photo'`).
 */
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const src = (...p) => path.join(root, 'assets-source', ...p)
const out = (...p) => path.join(root, ...p)

const BLACK = { r: 0, g: 0, b: 0, alpha: 1 }

const PHOTOS = [
  'pizza-chicken-ranch',
  'pizza-margherita',
  'pizza-mixed-cheese',
  'pizza-pepperoni',
  'pizza-tuna',
  'sandwiches',
  'cold-drinks',
  'neon-bull',
]

async function logo() {
  await mkdir(out('public', 'brand'), { recursive: true })
  await mkdir(out('public', 'icons'), { recursive: true })

  // Trim the black canvas around the logo (threshold keeps anti-aliased edges).
  const trimmed = await sharp(src('logo', 'logo-on-black-2000.png'))
    .trim({ background: '#000000', threshold: 10 })
    .toBuffer({ resolveWithObject: true })
  const { width, height } = trimmed.info
  console.log(`logo trimmed to ${width}x${height}`)

  // Wordmark logo (black background, small even padding) for headers.
  const pad = Math.round(width * 0.06)
  const logoPadded = await sharp(trimmed.data)
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: BLACK })
    .toBuffer()
  await sharp(logoPadded).resize({ width: 640 }).webp({ quality: 92 }).toFile(out('public', 'brand', 'logo.webp'))
  await sharp(logoPadded).resize({ width: 640 }).png({ compressionLevel: 9 }).toFile(out('public', 'brand', 'logo.png'))

  // Square badge: logo centred on a black square (used in the round avatar + icons).
  const squareSide = Math.round(Math.max(width, height) * 1.45)
  const square = await sharp({ create: { width: squareSide, height: squareSide, channels: 4, background: BLACK } })
    .composite([{ input: trimmed.data, gravity: 'center' }])
    .png()
    .toBuffer()
  await sharp(square).resize(560).webp({ quality: 92 }).toFile(out('public', 'brand', 'logo-badge.webp'))
  for (const size of [512, 192, 180, 48, 32]) {
    const name = size === 180 ? 'apple-touch-icon.png' : `icon-${size}.png`
    await sharp(square).resize(size).png().toFile(out('public', 'icons', name))
  }

  // Open Graph / social share image 1200x630.
  const ogLogo = await sharp(trimmed.data).resize({ height: 430 }).toBuffer()
  await sharp({ create: { width: 1200, height: 630, channels: 4, background: BLACK } })
    .composite([{ input: ogLogo, gravity: 'center' }])
    .jpeg({ quality: 88 })
    .toFile(out('public', 'brand', 'og-image.jpg'))
}

async function photos() {
  const dir = out('src', 'assets', 'photos')
  await mkdir(dir, { recursive: true })
  for (const name of PHOTOS) {
    const input = src('photos', `${name}.jpeg`)
    await sharp(input).rotate().resize({ width: 960, withoutEnlargement: true }).webp({ quality: 78 }).toFile(path.join(dir, `${name}.webp`))
    console.log(`photo ${name}`)
  }
}

await logo()
await photos()
console.log('assets ready')
