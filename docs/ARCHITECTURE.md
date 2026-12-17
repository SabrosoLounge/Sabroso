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

## Loyalty stamp card (implemented)

```
customer phone ── /loyalty, /card/<card> ─┐
cashier phone ─── /s/<card>, /staff ──────┼─ fetch /api/* ─▶ Cloudflare Pages Function (functions/api/[[path]].ts)
owner ─────────── /admin ─────────────────┘                    └─ server/loyalty-api.ts ─▶ Neon Postgres
```

- **Pages** (`src/loyalty/`): lazy-loaded, so the landing page and menu bundles don't grow. All text is in `src/loyalty/i18n.ts` (Arabic + English, RTL, Cairo font).
- **API** (`server/loyalty-api.ts`): one module with every rule. It only receives a `sql(text, params)` function: Neon's HTTP driver in production, PGlite (in-memory Postgres) in `npm run test:loyalty` and `npm run dev`.
- **Tables** (created on first request): `loyalty_customers` (card token, name, mobile unique, stamps, totals, last visit), `loyalty_events` (stamp / redeem log with bill amount and undo), `loyalty_sessions` (hashed staff / admin session tokens), `loyalty_attempts` (rate limiting).
- **Atomic rules**: stamping is one SQL statement. It only succeeds if the card has fewer than 5 stamps and wasn't stamped in the last 5 minutes, so two cashiers can't double-stamp.
- **Card token**: 128-bit random, in the card URL and the card QR. It identifies the card, but stamping still needs a staff session.

## Roadmap hooks (not implemented)

| Future feature | Where it plugs in |
|---|---|
| Size selection / add-ons | `PriceOption` already carries sizes. Add `modifierGroups?: { id, name, options: { name, price }[] }[]` to `MenuItem`; the **Extras** category already lists add-on prices. |
| Cart & ordering | Set `features.ordering` to true. Add a `CartProvider` (React context) around `<App/>`, an "Add" button inside `MenuItemRow` / `PhotoItemCard` behind the flag, and `/cart` and `/order` routes in `App.tsx`. |
| Order submission & tracking | New `src/services/orderService.ts` (API client) and an `/order/:id` route. Needs a backend (e.g. serverless functions on the same host). |
| POS integration | Map items by `posCode`. A sync job can write `menu.json` that `loadMenu()` fetches instead of the static import. |
| Menu admin | A headless CMS or an extra `/admin` section that edits the same JSON shape. The site then reads it via `loadMenu()`. The loyalty `/admin` login and sessions can be reused. |
| WhatsApp | Already wired: `whatsapp.enabled` in `src/config/links.ts`. |
| Arabic menu | The loyalty pages are already bilingual (`src/loyalty/i18n.ts`, Cairo font, RTL). For the menu, add `nameAr?` to `MenuItem` and reuse that language switch. |

## Build pipeline

- `scripts/prepare-assets.mjs`: trims the original logo (no redraw), makes icons, the OG image and WebP photos.
- `vite.config.ts` plugin `sabroso-pages`: injects SEO / Open Graph / JSON-LD from config and writes the `/menu` and `/review` static pages.
- `scripts/verify-menu.mjs`: re-reads the menu PDF and diffs it against `menu.ts`.
- `scripts/generate-qr.mjs` + `scripts/test-qr.mjs`: production QR codes and decoding tests.
