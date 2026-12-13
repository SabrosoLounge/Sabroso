# SABROSO Lounge – Digital Experience

Mobile-first brand landing page + digital menu for **SABROSO Lounge – Lounge and Coffee House**.
React 19 · TypeScript · Vite · Tailwind CSS 4. Static site: no server or database needed.

| Page | Path | What it is |
|---|---|---|
| Landing | `/` | Logo, socials, Digital Menu, Google Reviews, Instagram, TikTok, Facebook |
| Digital menu | `/menu` | 22 categories, 200 items, S/M prices in EGP, search, sticky category bar. Deep links like `/menu#pizza` |
| Review redirect | `/review` | Sends visitors straight to SABROSO's Google "write a review" form (used by QR code 3) |

---

## 1. Run it on your computer

Requires Node.js 20+.

```powershell
npm install
npm run dev
```

Open http://localhost:5173. To test the production build: `npm run build`, then `npm run preview`.

## 2. Where everything lives

```
src/
  data/menu.ts          ← ALL products, prices, sizes (edit this to change the menu)
  data/menu.types.ts    ← data model (ready for ordering/POS later)
  config/links.ts       ← Instagram, TikTok, Facebook, Google review URL, WhatsApp (off)
  config/brand.ts       ← names, tagline, SEO titles, logo paths
  config/features.ts    ← feature switches (search on, ordering off)
  assets/photos/        ← optimized real SABROSO photos (generated)
  components/           ← reusable UI (cards, illustrations, menu rows, nav)
  pages/                ← Landing, Menu, Review redirect, 404
  services/menuRepository.ts ← the one place the UI reads menu data from
assets-source/          ← originals: logo PDF, menu PDF, full-size photos
scripts/                ← assets, menu verification, QR generation + test
MENU_AUDIT.md           ← extraction report + items for the owner to confirm
```

## 3. Updating the menu

Open `src/data/menu.ts`. Each line is one item:

```ts
item('CAPPUCCINO', sm(105, 115)),   // Small 105, Medium 115
item('ESPRESSO', m(80)),            // Medium only
item('BROWNIES', one(130)),         // single price
item('BROWNIES', one(130), { available: false }),  // hidden from the menu, not deleted
```

Then:

```powershell
npm run verify:menu       # compares the data with the menu PDF in assets-source/menu
npm run build
```

`verify:menu` reports every difference from the PDF. After a deliberate price change, it will list that item: this is expected. When a new printed menu is issued, put the new PDF in `assets-source/menu/` (and remove the old one), then run `npm run verify:menu` to see exactly what changed.

**Adding a product photo:** put the original in `assets-source/photos/your-name.jpeg`. Add `'your-name'` to the `PHOTOS` list in `scripts/prepare-assets.mjs` and run `npm run assets`. Then use `{ image: 'your-name' }` on the item. Items with a photo show as a picture card automatically.

## 4. Changing links

Edit `src/config/links.ts` only.

- **Google review link:** `googleLinks.writeReview` (verified, see `MENU_AUDIT.md` §D). QR code 3 points to `/review`, which reads this value. You can change it here without reprinting the QR code.
- **WhatsApp:** set `whatsapp.enabled = true` and `phone` (e.g. `'2010XXXXXXXX'`). A WhatsApp card appears on the landing page.

---

## 5. Deploy (Netlify or Vercel)

Both work out of the box (`netlify.toml` / `vercel.json` included): HTTPS, custom domains and permanent URLs. Deploying needs **your** account, so these steps are yours.

### Option A – Netlify (simplest, no Git needed)

1. Run `npm run build`. This creates the `dist` folder.
2. Sign in at https://app.netlify.com → **Add new site → Deploy manually** → drag the `dist` folder in.
3. **Site configuration → Change site name** → e.g. `sabroso-lounge`. Your permanent URL is then `https://sabroso-lounge.netlify.app`.
4. For later updates, drag a new `dist` folder onto the site's **Deploys** tab. The URL stays the same, so printed QR codes keep working.

### Option B – Vercel (via GitHub, auto-deploys on every change)

1. Put this folder in a GitHub repository.
2. Sign in at https://vercel.com → **Add New → Project** → import the repo. Vercel detects Vite. Press **Deploy**.
3. Use the **production** domain (`https://<project>.vercel.app`), not the long per-deploy preview links.

### Custom domain (e.g. `sabrosolounge.com`)

Netlify: **Domain management → Add a domain**. Vercel: **Settings → Domains**. Follow the DNS records they show at your domain registrar. HTTPS is issued automatically.
**Decide the final domain before printing QR codes.** The codes encode the address.

The live address is set in `src/config/links.ts` (`productionUrl`, currently https://sabroso-lounge.vercel.app). Canonical links, social-share previews, robots.txt and sitemap.xml use it. If you move to your own domain, change it there (or set `SITE_URL` in the host's settings), push, and regenerate the QR codes. Unknown addresses show the site's own "not found" page via `dist/404.html`.

---

## 6. QR codes (after deployment)

```powershell
npm run qr -- --url https://sabroso-lounge.vercel.app
npm run test:qr -- --online
```

This creates `qr/`:

| File | Use |
|---|---|
| `sabroso-qr-main.png/.svg` | Landing page |
| `sabroso-qr-menu.png/.svg` | Digital menu (`/menu`) |
| `sabroso-qr-reviews.png/.svg` | Google Reviews (via `/review`) |
| `print/*-card.png/.svg/.pdf` | Ready-to-print labelled cards (PDF is vector, 101.6 × 127 mm) |
| `print/sabroso-qr-all-cards-A4.pdf` | All three cards on one A4 page with cut lines |
| `manifest.json` | Exact URL inside each code |

- 2400 px PNG at 300 dpi. The SVG is vector, so the printer can use any size.
- Black on white, 4-module quiet zone, error correction **H** (still scans with ~30 % damage or glare).
- Recommended printed size: at least **3 × 3 cm** for table cards, larger for posters.
- The generator **refuses localhost / preview URLs**, so placeholder codes can't be printed by mistake.
- `test:qr` decodes every file at full and small sizes. `--online` also checks each URL responds.
- `--review direct` encodes Google's review URL itself instead of `/review`. Not recommended: the target can then never change without reprinting.

Always scan the printed proof with an iPhone and an Android phone before mass printing.

## 7. Quality checks

```powershell
npm run typecheck
npm run lint
npm run verify:menu
npm run build
```

## 8. Future features

See `docs/ARCHITECTURE.md`: ordering, cart, add-ons, POS sync and admin dashboard all plug into the existing data model and service layer. None is built yet.
