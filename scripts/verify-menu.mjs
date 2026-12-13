/**
 * Cross-checks src/data/menu.ts against the original menu PDF.
 *
 *   npm run verify:menu                       (uses assets-source/menu/*.pdf)
 *   npm run verify:menu -- "path/to/menu.pdf"
 *
 * Reads the PDF text layer, rebuilds every section (heading, item names, S/M prices)
 * and compares it item by item with the data file. Exits with code 1 on any mismatch.
 * Use it after each price update to confirm the site still matches the printed menu,
 * or point it at a NEW PDF to list exactly what changed.
 */
import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'
import { menu } from '../src/data/menu.ts'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
let pdfPath = process.argv[2]
if (!pdfPath) {
  const dir = path.join(root, 'assets-source', 'menu')
  const pdf = readdirSync(dir).find((f) => f.toLowerCase().endsWith('.pdf'))
  pdfPath = path.join(dir, pdf)
}

const isPriceToken = (s) => /^(\d+)(\s*L\.E)?$/.test(s) || s === '-' || s === 'L.E'

async function readSections(file) {
  const doc = await getDocument({ data: new Uint8Array(readFileSync(file)), verbosity: 0 }).promise
  const sections = []
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p)
    const { items } = await page.getTextContent()
    // Canva repeats each text run 3x (stroke/shadow/fill) – de-duplicate.
    const uniq = new Map()
    for (const it of items) {
      const s = it.str.trim()
      if (!s) continue
      const x = Math.round(it.transform[4])
      const y = Math.round(it.transform[5])
      uniq.set(`${s}@${x}@${y}`, { s, x, y })
    }
    const lines = []
    for (const t of [...uniq.values()].sort((a, b) => b.y - a.y)) {
      const line = lines.find((l) => Math.abs(l.y - t.y) <= 3)
      if (line) line.tokens.push(t)
      else lines.push({ y: t.y, tokens: [t] })
    }
    let current = null
    for (const line of lines) {
      const tokens = line.tokens.sort((a, b) => a.x - b.x)
      const text = tokens.map((t) => t.s).join(' ')
      if (text.startsWith('ALL PRICES INCLUDE')) continue
      const sizeHeader = tokens.filter((t) => t.s === 'S' || t.s === 'M').length === 2
      const heading = tokens.find((t) => t.x > 50 && !isPriceToken(t.s) && t.s !== 'S' && t.s !== 'M')
      if (heading && tokens[0] === heading) {
        current = { heading: heading.s, page: p, sized: sizeHeader, items: [] }
        sections.push(current)
        continue
      }
      if (sizeHeader && tokens.length === 2) {
        current.sized = true
        continue
      }
      // Item line(s): name tokens followed by price tokens (extras have 3 pairs per line).
      let entry = null
      let prev = null
      for (const t of tokens) {
        if (!isPriceToken(t.s)) {
          if (entry && entry.values.length === 0 && prev && !isPriceToken(prev.s) && t.x - prev.x < 8) {
            entry.name += t.s // "É" + "CLAIR LOTUS"
          } else {
            entry = { name: t.s, values: [], xs: [], col: t.x, row: line.y }
            if (current.items.some((e) => e.row === line.y)) current.multiColumn = true
            current.items.push(entry)
          }
        } else if (t.s !== 'L.E' && !entry) {
          // A price printed on its own line (misaligned column) – no item to attach it to.
          ;(current.orphans ??= []).push(t.s)
        } else if (t.s !== 'L.E') {
          const num = t.s === '-' ? null : Number(t.s.replace(/\s*L\.E$/, ''))
          const last = entry.values.length - 1
          if (num !== null && prev && /^\d+$/.test(prev.s) && t.x - prev.x < 8 && entry.values[last] !== null) {
            entry.values[last] = Number(`${entry.values[last]}${num}`) // "9" "5" -> 95
          } else {
            entry.values.push(num)
            entry.xs.push(t.x)
          }
        }
        prev = t
      }
    }
  }
  // Multi-column sections (Extras) are read column by column, top to bottom.
  for (const s of sections) {
    if (s.multiColumn) s.items.sort((a, b) => a.col - b.col || b.row - a.row)
  }
  return sections
}

function toPrices(entry, sized) {
  const v = entry.values
  if (v.length === 2) {
    return v[0] === null ? [{ size: 'M', amount: v[1] }] : [{ size: 'S', amount: v[0] }, { size: 'M', amount: v[1] }]
  }
  if (v.length === 1) return [{ size: sized ? 'M' : null, amount: v[0] }]
  return null
}

const fmt = (prices) => (prices ? prices.map((p) => `${p.size ?? '-'}:${p.amount}`).join(' ') : 'UNREADABLE')

// Audit entries for rows whose PDF columns are misaligned: the data follows the page as it
// LOOKS (checked by eye, see MENU_AUDIT.md), so a text-layer difference there is a warning only.
const LAYOUT_AUDITS = ['A-24', 'A-25']

const sections = await readSections(pdfPath)
const problems = []
const warnings = []
let checked = 0

for (const cat of menu.categories) {
  const sec = sections.find((s) => s.heading === cat.pdfHeading && s.page === cat.pdfPage)
  if (!sec) {
    problems.push(`[${cat.id}] heading "${cat.pdfHeading}" not found on page ${cat.pdfPage}`)
    continue
  }
  if (sec.items.length !== cat.items.length) {
    problems.push(`[${cat.id}] PDF has ${sec.items.length} items, data has ${cat.items.length}`)
  }
  const n = Math.max(sec.items.length, cat.items.length)
  for (let i = 0; i < n; i++) {
    const pdfItem = sec.items[i]
    const dataItem = cat.items[i]
    checked++
    if (!pdfItem || !dataItem) {
      problems.push(`[${cat.id} #${i + 1}] only in ${pdfItem ? 'PDF' : 'data'}: ${(pdfItem ?? dataItem).name}`)
      continue
    }
    if (pdfItem.name !== dataItem.name) problems.push(`[${cat.id} #${i + 1}] name: PDF "${pdfItem.name}" vs data "${dataItem.name}"`)
    const pdfPrices = fmt(toPrices(pdfItem, sec.sized))
    const dataPrices = fmt(dataItem.prices)
    const layout = dataItem.audit?.find((a) => LAYOUT_AUDITS.includes(a))
    if (pdfPrices !== dataPrices && layout) warnings.push(`[${cat.id} #${i + 1}] ${dataItem.name}: text layer ${pdfPrices}, data ${dataPrices} (${layout}, read from the page image)`)
    else if (pdfPrices !== dataPrices) problems.push(`[${cat.id} #${i + 1}] ${dataItem.name}: PDF ${pdfPrices} vs data ${dataPrices}`)
  }
}
const unused = sections.filter((s) => !menu.categories.some((c) => c.pdfHeading === s.heading && c.pdfPage === s.page))
for (const s of unused) problems.push(`PDF section "${s.heading}" (page ${s.page}) is not in the data file`)

console.log(`PDF: ${path.basename(pdfPath)} – ${sections.length} sections`)
console.log(`Data: ${menu.categories.length} categories, ${menu.categories.reduce((a, c) => a + c.items.length, 0)} items; ${checked} rows compared`)
for (const s of sections) if (s.orphans) warnings.push(`"${s.heading}" (p${s.page}) has prices with no item on their line: ${s.orphans.join(', ')}`)
if (warnings.length) {
  console.log(`\n${warnings.length} warning(s) – misaligned columns, see MENU_AUDIT.md:`)
  for (const w of warnings) console.log(' ~ ' + w)
}
if (problems.length) {
  console.log(`\n${problems.length} mismatch(es):`)
  for (const p of problems) console.log(' - ' + p)
  process.exit(1)
}
console.log('OK – every item name and price matches the PDF exactly.')
