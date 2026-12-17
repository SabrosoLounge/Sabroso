# SABROSO Lounge – Digital Experience

Mobile-first brand landing page + digital menu for **SABROSO Lounge – Lounge and Coffee House**.
React 19 · TypeScript · Vite · Tailwind CSS 4, hosted free on **Cloudflare Pages** (https://sabroso-lounge.pages.dev) with a free **Neon** Postgres database for the loyalty card. The old https://sabroso-lounge.vercel.app forwards every address there, so QR codes printed with it keep working. (Netlify was tried first, but `netlify.app` addresses don't open from Egyptian networks.)

| Page | Path | What it is |
|---|---|---|
| Landing | `/` | Opened by the one printed QR code. Big buttons: Menu, Loyalty card, Rate us on Google; then WhatsApp, Location, Instagram, TikTok, Facebook. No staff / admin links |
| Digital menu | `/menu` | 22 categories, 200 items, S/M prices in EGP, search, sticky category bar. Deep links like `/menu#pizza` |
| Review redirect | `/review` | Sends visitors straight to SABROSO's Google "write a review" form (used by QR code 3) |
| Loyalty: join | `/loyalty` | Table QR (code 4). Customer registers once with name + mobile (Arabic / English) |
| Loyalty: my card | `/card/<card>` | The customer's stamp card with their QR; can be saved to the home screen |
| Loyalty: cashier | `/staff`, `/s/<card>` | Scanning a customer's card QR opens this. Staff PIN needed to add a stamp or give the free drink |
| Loyalty: admin | `/admin` | Password protected: customers, visits, last visit, "not visited 21+ days", Excel / Google Contacts export |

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

## 5. Loyalty stamp card

**Rules** (`src/config/loyalty.ts`): 1 stamp per bill of **500 EGP** or more. After **5** stamps the next visit is **1 free drink**; giving it restarts the card at 0.

**How it works in the café**
1. The customer scans the table QR (`/loyalty`), enters name + mobile once, and gets their card at `/card/…`. It stays on their phone and can be added to the home screen.
2. At the till, the cashier scans the QR on the customer's card with the **cashier phone's camera**. That opens `/s/…`. The first time per shift, the cashier enters the **staff PIN**; the phone then stays unlocked for 12 hours (**Lock** button to end it).
3. Cashier types the bill total → **Add stamp**. With 5 stamps the screen shows **Give free drink** instead.
4. Mistake? **Undo last action** works for 15 minutes. A second stamp within 5 minutes is refused (double scan).
5. Customer lost their phone or cleared it? Cashier → **Find by mobile** → **Show card code** → the customer scans it to get their card back. Registering again with the same number is refused, so nobody can take over someone else's card.

**Security**: customers can only read their own card. Stamps and free drinks need a session from the staff PIN; `/admin` needs the admin password. Both secrets are stored only as Cloudflare secrets, never in the code. After 8 wrong tries from one connection (or 40 overall) logins pause for 15 minutes.

**Admin** (`/admin`): filter **Not visited 21+ days** (the number is adjustable), **Free drink ready**, **No stamps yet**, search. **Export Excel / CSV** has local numbers and a WhatsApp link per customer. **Export for Google Contacts** imports at contacts.google.com; once the contacts sync to the phone, create the broadcast list in the WhatsApp Business app. Broadcasts only reach customers who have saved your number.

**Server code**: `server/loyalty-api.ts` (all rules, run as the Cloudflare Pages Function `functions/api/[[path]].ts` at `/api/*`). The database tables are created automatically on first use. `npm run test:loyalty` runs 51 checks against an in-memory Postgres. `npm run dev` / `npm run preview` include a local API with a throwaway in-memory database. Put test values for `STAFF_PIN` and `ADMIN_PASSWORD` in `.env.local` (see `.env.example`).

**Cloudflare secrets** (dash.cloudflare.com → Workers & Pages → sabroso-lounge → Settings → Variables and Secrets, type **Secret**, environment Production):

| Variable | Value |
|---|---|
| `DATABASE_URL` | Neon connection string (Neon → Connect) |
| `STAFF_PIN` | 6+ digits, shared with cashiers only |
| `ADMIN_PASSWORD` | 12+ characters, owner only |

Check the setup at `/api/health`: it reports `db`, `staffPinSet` and `adminPasswordSet` as true / false, never the values. After changing a secret, deploy again (section 6) so it takes effect.

**Free plan notes**: Cloudflare Pages Free allows commercial use, 500 deploys a month and 100,000 API requests a day. Neon Free sleeps after 5 idle minutes, so the first request after a quiet spell takes about a second longer.

---

## 6. Deploy (Cloudflare Pages)

Deploys are made from this folder with the Cloudflare CLI (pushing to GitHub does **not** deploy to Cloudflare):

```powershell
npx wrangler login
npm run build
npx wrangler pages deploy --branch main
```

`wrangler.toml` holds the project settings; `public/_redirects` (app pages) and `public/_headers` (security / noindex headers) are copied into `dist`; `functions/` is the `/api` function. Drag-and-drop uploads in the dashboard can't be used: they skip the function. After changing a secret, deploy again so it takes effect.

**Vercel (old address)**: `vercel.json` turns the old Vercel project into a redirect only. Every path forwards to the same path on Cloudflare Pages, so the codes printed with `sabroso-lounge.vercel.app` still work. Keep that Vercel project; deleting it would break those printed codes.

### Custom domain (e.g. `sabrosolounge.com`)

Cloudflare Pages: **Custom domains → Set up a domain**. Vercel: **Settings → Domains**. Follow the DNS records they show at your domain registrar. HTTPS is issued automatically.
**Decide the final domain before printing QR codes.** The codes encode the address.

The live address is set in `src/config/links.ts` (`productionUrl`, currently https://sabroso-lounge.pages.dev). Canonical links, social-share previews, robots.txt and sitemap.xml use it. If you move to your own domain, change it there (or set `SITE_URL` in the host's settings), push, and regenerate the QR codes. Unknown addresses show the site's own "not found" page via `dist/404.html`.

---

## 7. QR codes (after deployment)

```powershell
npm run qr -- --url https://sabroso-lounge.pages.dev
npm run test:qr -- --online
```

There is **one** QR code. It opens the homepage, which links to the menu, loyalty card, Google review, WhatsApp, location and socials. This creates `qr/`:

| File | Use |
|---|---|
| `print/sabroso-qr-card.pdf` | **For the print shop.** A6 card (105 × 148 mm) in Arabic + English, plus 3 mm bleed on every side (page 111 × 154 mm). Vector QR, fonts embedded |
| `print/sabroso-qr-card.png` | Same card, 300 dpi, trimmed to A6 (1240 × 1748 px), for WhatsApp / previews / photo printing |
| `print/sabroso-qr-card-A4-4up.pdf` | 4 cards on one A4 page with cut lines, for a home / office printer |
| `sabroso-qr-main.png/.svg` | The bare code (2400 px PNG / vector SVG) for posters, menus or stickers |
| `manifest.json` | Exact URL inside the code |

- The card is laid out in HTML and printed by the installed Chrome or Edge, so Arabic letters join correctly. The logo is the original (`assets-source/logo`), unchanged.
- Black on white inside the code, 4-module quiet zone, error correction **H** (still scans with ~30 % damage or glare). On the card the code is about 5 × 5 cm.
- The generator **refuses localhost / preview URLs**, so placeholder codes can't be printed by mistake.
- `test:qr` decodes every file at full and small sizes. `--online` also checks the URL responds.
- The old addresses `/menu`, `/review` and `/loyalty` keep working, so any code printed earlier still opens the right page.

Always scan the printed proof with an iPhone and an Android phone before mass printing.

## 8. Quality checks

```powershell
npm run typecheck
npm run lint
npm run verify:menu
npm run test:loyalty
npm run build
```

## 9. Future features

See `docs/ARCHITECTURE.md`: ordering, cart, add-ons, POS sync and admin dashboard all plug into the existing data model and service layer. None is built yet.
