# SABROSO Menu – Extraction Audit Report

**Source file:** `Update SABROSO Menu 12-2026 .pdf` (9 pages, exported from Canva), copy kept in `assets-source/menu/`
**Updated:** 14 Dec 2026. It replaces `Update SABROSO Menu 2026 .pdf`, which is kept in the git history.
**Data file:** `src/data/menu.ts`
**Result:** 22 categories · 200 items. All prices match the new PDF; see §E for what changed.

## How the extraction was done

1. **Page images:** all 9 pages were rendered at 1600 × 2848 px and read line by line.
2. **Text layer:** the PDF's embedded text was extracted separately, with each word's position on the page.
3. **Cross-check:** both readings agreed on every item and every price. The comparison is automated in `npm run verify:menu`. That script re-reads the PDF and fails if any name or price in `menu.ts` differs. A deliberate wrong price (V60 115 instead of 110) was caught, so the check works.

**Rules applied:** no price was changed or estimated. No spelling was corrected. Repeated items were kept. Every category from the PDF is included.
Entries below are **for the owner to confirm**. Nothing here has been "fixed" on the live menu.

---

## A. Items needing owner confirmation

| ID | Category (page) | As printed | Question / observation | Shown on site as |
|---|---|---|---|---|
| **A-01** | Hot Drinks (p1) | ESPRESSO MACCHITO | Probable typo for "Macchiato". | as printed |
| **A-02** | Hot Drinks (p1) | WHITE MOCHA ×2 | Listed twice. In the 12-2026 PDF the 8th row is **S 135 / M 155** and the last row is **S 140 / M 155**. Duplicate with a typo, or two different drinks (e.g. *White Hot Chocolate*)? | both kept, both prices |
| **A-03** | Tea (p2) | all 9 tea items | The page has S / M column headers, but every tea price sits in the **M** column and S is empty (not even "-"). Shown as Medium only. Is that right for kettles, too? | "M" price only |
| **A-04** | Tea (p2) | LETTLE CARDAMOM | Probable typo for "KETTLE CARDAMOM" (sits under Kettle Mint / Kettle Clove). | as printed |
| **A-05** | Iced Coffee (p2) | ICED SALTED CARAMELLATTE | Missing space ("Caramel Latte"). The text layer also has a leading space before "ICED WHITE CHOCOLATE". That space was trimmed; it changes no wording. | as printed |
| **A-06** | Milk Blend (p3) | STRAWBERRY MILH BLEND | Probable typo for "MILK". | as printed |
| **A-07** | Soft Drink (p3) | WATER MINRAL (was "MINRAL WATER") | Probable typo for "MINERAL". | as printed |
| **A-08** | Bakery (p4) | CHEESE CROISSANT ×2, both 115 L.E | Now the same price, but still listed twice (rows 2 and 4). Duplicate, or two different products (e.g. *Turkey & Cheese*)? | both kept |
| **A-09** | Bakery (p4) | NUTELLA CROISSANT PASTRAMI – 155 | ⚠️ Looks like two items merged into one line (*Nutella Croissant* and *Pastrami Croissant*) with one price. Please confirm the item(s) and price(s). | as printed, one line |
| **A-10** | Bakery (p4) | PLAN CROISSANT | Probable typo for "PLAIN". | as printed |
| **A-11** | Salad (p4) | CHICKEN CEASARSALAD | Spelling ("Caesar Salad", missing space). | as printed |
| ~~A-12~~ | Salad (p4) | ~~SALAD – 170~~ | **Resolved by the 12-2026 PDF:** the lines now read GREEK SALAD 155 and TUNA SALAD 175. | – |
| **A-13** | Pizza (p4) | MIXED CHESSE | Probable typo for "CHEESE". | as printed |
| **A-14** | Dessert (p5) | ÉCLAIR … / ECLAIR … | Accent is inconsistent: four items use "É", two use "E". | as printed |
| **A-15** | Can-Milk Blend (p7) | CHOCOLATE CHIPS MILKBLEND | Missing space. | as printed |
| **A-16** | Can-Milk Blend (p7) | MIX BERRIES MILK BLEND **and** BERRY MILK BLEND | Two similar items at the same price. Are they different drinks? | both kept |
| **A-17** | Can-Milk Blend / Can-Frappe (p7) | PISTASHIO MILK BLEND, PISTASHIO FRAPPE | Spelling "PISTACHIO" (correct elsewhere). | as printed |
| **A-18** | Can-Frappe (p7) | COFFEE FRAPPE – S **150** / M 185 | ⚠️ Every other can frappe is 170 / 185. Is Small really 150? | 150 / 185 as printed |
| **A-19** | Can-Ice (p8) | ICE-CHOCOLATE – S 170 / M **175** | The 12-2026 PDF fixes the old 160 / 160. Every other can-ice latte is now 170 / **185**. Is 175 correct? | 170 / 175 as printed |
| **A-20** | Can-Ice (p8) | MOJITIO … (7 items) | Spelling "MOJITO". "RASBERRY" spelling. Mojitos are listed under **Can-Ice**; please confirm that is the right category. Medium only. | as printed |
| ~~A-21~~ | Can-Juice (p8) | all 5 juices | **Resolved by the 12-2026 PDF:** each juice now has one price, 160. | 160 |
| **A-22** | Can-Juice (p8) | PASSION COCKTEL | Spelling "COCKTAIL". | as printed |
| **A-23** | Extras (p1) | VANILLA SYRUO, HAZELNUT SYRUO, CARAMELL POWDER, CHOCOLATA SAUCE | Spelling (SYRUP, CARAMEL, CHOCOLATE). | as printed |
| **A-24** | Milk Blend (p3), Can-Milk Blend (p7) | Milk Blend S column; PISTASHIO MILK BLEND (can) | ⚠️ **Misaligned column in the 12-2026 PDF.** Ten "140" Small prices are squeezed beside the first 8 rows. OREO, CHOCOLATE and PISTACHIO MILK BLEND have no Small next to them. The site shows S 140 / M 160 for the first 8 and **M 160 only** for the last 3. In the can list, PISTASHIO MILK BLEND has no Small (it was S/M before). ✅ **Confirmed by the owner on 14 Dec 2026.** | as the page looks (confirmed) |
| **A-25** | Turkish Coffee (p9) | TURKISH COFFEE, TURKISH COFFEE HERBS | ⚠️ **Misaligned column in the 12-2026 PDF.** The M prices (85, 90) sit one row below their items, with "L.E" alone on the Turkish Coffee row. Read as **Turkish Coffee S 70 / M 85** and **Turkish Coffee Herbs S 75 / M 90**. Both Small prices went **down** (75 → 70, 80 → 75). ✅ **Confirmed by the owner on 14 Dec 2026.** | 70 / 85 and 75 / 90 (confirmed) |
| **A-26** | New Hot Drinks (p6) | HOMOS EL SHAM – M 135 | New item. Spelling as printed (often written "Hummus El Sham"). Medium only ("-" in S). | as printed |

### Photos

| ID | Item | Note |
|---|---|---|
| **P-01** | All 5 pizzas | Real SABROSO photos from `Raw Footage/WhatsApp Image 2026-01-06 …` were matched to pizzas **by looking at the toppings**: chicken + ranch drizzle → Chicken Ranch; tomato + basil → Margherita; pepperoni → Pepperoni; cheese only → Mixed Cheese; olives/onion/tomato → Tuna. Please confirm each match. |

---

## B. Structure decisions (not changes to content)

| ID | Decision |
|---|---|
| **G-01** | **Category order** follows the brief: Hot Drinks → … → Specialty Coffee → Extras. In the PDF, Extras is printed on page 1 under Hot Drinks. **New Hot Drinks** (new in the 12-2026 PDF, page 6) is shown straight after Hot Drinks so the hot drinks stay together. |
| **G-02** | **Category titles**: the PDF uses singular headings for SOFT DRINK, SALAD and DESSERT. The site shows the brief's names (Soft Drinks, Salads, Desserts). The PDF heading is stored in `pdfHeading` for every category. |
| **G-03** | **Extras order**: printed in three columns; read top-to-bottom, left column first. |
| **G-04** | **"-" in the S column** (e.g. Espresso, Cortado, Flat White, Black Forest, Cold Brew, French Coffee, Mojitos) means no Small size. These items show the Medium price only. |
| **G-05** | **Footer wording**: the PDF says "ALL PRICES INCLUDE 14% NOT INCLUDE SERVICE". The site shows the agreed wording: "All prices include 14% VAT. Service charge is not included." |
| **G-06** | **Currency**: the PDF uses "L.E". The site uses EGP, as requested. Amounts are unchanged. |
| **G-07** | **Item name capitalisation**: names are stored exactly as printed (UPPER CASE) and displayed in upper case in the brand font. |

## C. Not in the PDF (left out on purpose)

- No descriptions, ingredients, calories or allergens are printed, so none were invented.
- No Arabic item names are printed.

## D. Google Reviews link – verification

| Check | Result |
|---|---|
| Supplied link `https://share.google/MDePSYfnfVMZEGBSK` | Opens Google's business panel **"SABROSO" – Coffee shop, El-Basatin Sharkeya, Cairo**: 4.4★, 303 reviews (14 Dec 2026). Its menu highlights include *White Mocha Frappe Cans* and *Éclair*, which match this menu. |
| Place ID found on that page | `ChIJLU7q-tM5WBQRVeSaFmJYE-A` (customer ID 16146346267362649173) |
| Place ID opened in Google Maps | Same business: "SABROSO", 4.4, 303 reviews, X8C9+FGX El-Basatin Sharkeya ✅ |
| Write-a-review URL | `https://search.google.com/local/writereview?placeid=ChIJLU7q-tM5WBQRVeSaFmJYE-A`. This is Google's documented format. It asks for a Google sign-in first (expected), so the final review box could not be opened without an account. ✅ **Confirmed by the owner on 14 Dec 2026:** the printed Reviews QR code opens the Google review form. |

Note: the Google profile is titled **"SABROSO"** (not "SABROSO Lounge") and the address shows El-Basatin Sharkeya. If that is not your branch, tell us and the link will be replaced in `src/config/links.ts`.

---

## E. 12-2026 price update (14 Dec 2026)

Compared item by item with the previous PDF. All rows were read from the page images and checked by `npm run verify:menu` against the new PDF's text layer. The only differences are the misaligned rows in A-24 and A-25, which the owner confirmed. The script still lists them as warnings, because the PDF's text layer is out of line there. A deliberately wrong price (V60 126) was caught.

- **160 prices changed** across every category except Frappuccino and Extras (unchanged). Most rose by 5–25 L.E. Examples: Espresso 80 → 92, Cappuccino 105/115 → 125/135, pizzas 200/220 → 215/235, coffee beans +50, specialty coffee 110 → 125.
- **Prices that went down:** Carrot Cake 170 → 140; Turkish Coffee S 75 → 70 and Turkish Coffee Herbs S 80 → 75 (both A-25).
- **New category:** New Hot Drinks (5 items): Hot Chocolate Marshmallow 170/185, Hot Sahlab Original 130/150, Hot Sahlab Pistachio 160/180, Hot Sahlab Lotus 160/180, Homos El Sham M 135.
- **Renamed as printed:** Soft Drink: "SPARKLING WATER" → **SPARKLING** 70, "MINRAL WATER" → **WATER MINRAL** 20. Salad: "GREEK SALAD TUNA" / "SALAD" → **GREEK SALAD** 155 / **TUNA SALAD** 175.
- **Size changes:** Can-Juice is now one price (160). Milk Blend Oreo / Chocolate / Pistachio and Can Pistashio Milk Blend now show Medium only (A-24).

## Owner sign-off

When an item above is confirmed or corrected, edit `src/data/menu.ts`. Remove its `audit: [...]` reference and run `npm run verify:menu`. The check will then report the edit as a deliberate difference from the old PDF. If a new PDF is issued, run `npm run verify:menu -- "path/to/new.pdf"` to list every difference.
