# Architecture

## Principles

- **Data is separate from design.** Products and prices live only in `src/data/menu.ts`. Links in `src/config/links.ts`, brand wording in `src/config/brand.ts`. Components never hard-code a product, price or URL.
- **One data entry point.** UI reads the menu through `src/services/menuRepository.ts` (`useMenu()`, `loadMenu()`, `searchMenu()`). Swapping the static file for an API changes this file only.
- **Static, fast, offline-friendly.** No backend. The whole menu ships in the JS bundle (~98 KB gzipped including React). Photos are lazy-loaded WebP.
- **Stable URLs.** `/`, `/menu`, `/review` are printed in QR codes and must never change. `dist/menu/index.html` and `dist/review/index.html` are real files, so they work even without host rewrite rules.

## Data model (`src/data/menu.types.ts`)

```
Menu
 ├─ currency 'EGP', taxNote, source (PDF name/pages/date)
 └─ categories[]  MenuCategory { id, title, pdfHeading, pdfPage, illustration, cover?, coverFocus?, items[] }
                    └─ items[]  MenuItem { id, name, prices[], image?, available?, audit?, description?, posCode? }
                                  └─ prices[]  PriceOption { size: 'S' | 'M' | null, amount }
```

- `id` is generated as `<category>--<slug>` (`-2` for repeated names) and is stable as long as names don't change. Set `posCode` when POS integration starts.
- `available: false` hides an item without deleting it (e.g. sold out).
- `audit` links an item to `MENU_AUDIT.md`. It is never shown to customers.

## Roadmap hooks (not implemented)

| Future feature | Where it plugs in |
|---|---|
| Size selection / add-ons | `PriceOption` already carries sizes. Add `modifierGroups?: { id, name, options: { name, price }[] }[]` to `MenuItem`; the **Extras** category already lists add-on prices. |
| Cart & ordering | Set `features.ordering` to true. Add a `CartProvider` (React context) around `<App/>`, an "Add" button inside `MenuItemRow` / `PhotoItemCard` behind the flag, and `/cart` and `/order` routes in `App.tsx`. |
| Order submission & tracking | New `src/services/orderService.ts` (API client) and an `/order/:id` route. Needs a backend (e.g. serverless functions on the same host). |
| POS integration | Map items by `posCode`. A sync job can write `menu.json` that `loadMenu()` fetches instead of the static import. |
| Admin dashboard | Separate `/admin` app or headless CMS that edits the same JSON shape. The site then reads it via `loadMenu()`. |
| WhatsApp | Already wired: `whatsapp.enabled` in `src/config/links.ts`. |
| Arabic version | Add `nameAr?` to `MenuItem` and a language toggle. Oswald/Manrope would be paired with an Arabic font (e.g. Cairo). |

## Build pipeline

- `scripts/prepare-assets.mjs`: trims the original logo (no redraw), makes icons, the OG image and WebP photos.
- `vite.config.ts` plugin `sabroso-pages`: injects SEO / Open Graph / JSON-LD from config and writes the `/menu` and `/review` static pages.
- `scripts/verify-menu.mjs`: re-reads the menu PDF and diffs it against `menu.ts`.
- `scripts/generate-qr.mjs` + `scripts/test-qr.mjs`: production QR codes and decoding tests.
