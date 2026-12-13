# SABROSO Menu – Extraction Audit Report

**Source file:** `Update SABROSO Menu 2026 .pdf` (9 pages, exported from Canva), copy kept in `assets-source/menu/`
**Extracted:** 14 Dec 2026
**Data file:** `src/data/menu.ts`
**Result:** 21 categories · 195 items · 0 price changes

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
| **A-02** | Hot Drinks (p1) | WHITE MOCHA ×2 | Listed twice (8th and last row), both S 130 / M 135. Duplicate, or was the last row meant to be a different drink (e.g. *White Hot Chocolate*)? | both kept |
| **A-03** | Tea (p2) | all 9 tea items | The page has S / M column headers, but every tea price sits in the **M** column and S is empty (not even "-"). Shown as Medium only. Is that right for kettles, too? | "M" price only |
| **A-04** | Tea (p2) | LETTLE CARDAMOM | Probable typo for "KETTLE CARDAMOM" (sits under Kettle Mint / Kettle Clove). | as printed |
| **A-05** | Iced Coffee (p2) | ICED SALTED CARAMELLATTE | Missing space ("Caramel Latte"). The text layer also has a leading space before "ICED WHITE CHOCOLATE". That space was trimmed; it changes no wording. | as printed |
| **A-06** | Milk Blend (p3) | STRAWBERRY MILH BLEND | Probable typo for "MILK". | as printed |
| **A-07** | Soft Drink (p3) | MINRAL WATER | Probable typo for "MINERAL". | as printed |
| **A-08** | Bakery (p4) | CHEESE CROISSANT – 100 L.E **and** CHEESE CROISSANT – 110 L.E | ⚠️ **Same name, two different prices.** Which is correct, or are these two different products (e.g. one is a *Turkey & Cheese* croissant)? | both kept, both prices |
| **A-09** | Bakery (p4) | NUTELLA CROISSANT PASTRAMI – 140 | ⚠️ Looks like two items merged into one line (*Nutella Croissant* and *Pastrami Croissant*) with one price. Please confirm the item(s) and price(s). | as printed, one line |
| **A-10** | Bakery (p4) | PLAN CROISSANT | Probable typo for "PLAIN". | as printed |
| **A-11** | Salad (p4) | CHICKEN CEASARSALAD | Spelling ("Caesar Salad", missing space). | as printed |
| **A-12** | Salad (p4) | SALAD – 170 | Generic name with no type. Which salad is this? | as printed |
| **A-13** | Pizza (p4) | MIXED CHESSE | Probable typo for "CHEESE". | as printed |
| **A-14** | Dessert (p5) | ÉCLAIR … / ECLAIR … | Accent is inconsistent: four items use "É", two use "E". | as printed |
| **A-15** | Can-Milk Blend (p7) | CHOCOLATE CHIPS MILKBLEND | Missing space. | as printed |
| **A-16** | Can-Milk Blend (p7) | MIX BERRIES MILK BLEND **and** BERRY MILK BLEND | Two similar items at the same price. Are they different drinks? | both kept |
| **A-17** | Can-Milk Blend / Can-Frappe (p7) | PISTASHIO MILK BLEND, PISTASHIO FRAPPE | Spelling "PISTACHIO" (correct elsewhere). | as printed |
| **A-18** | Can-Frappe (p7) | COFFEE FRAPPE – S 140 / M 150 | ⚠️ Every other can frappe is 160 / 170. 140 / 150 equals the *regular* (non-can) Coffee Frappe price. Intentional? | 140 / 150 as printed |
| **A-19** | Can-Ice (p8) | ICE-CHOCOLATE – S 160 / M **160** | ⚠️ Small and Medium are the same price. Every other can-ice item is 160 / 170. Should M be 170? | 160 / 160 as printed |
| **A-20** | Can-Ice (p8) | MOJITIO … (7 items) | Spelling "MOJITO". "RASBERRY" spelling. Mojitos are listed under **Can-Ice**; please confirm that is the right category. Medium only. | as printed |
| **A-21** | Can-Juice (p8) | all 5 juices | Prices are in two columns (140 / 150), but Can-Juice has no S / M header of its own. They are treated as S / M, like Can-Ice directly above. | S 140 / M 150 |
| **A-22** | Can-Juice (p8) | PASSION COCKTEL | Spelling "COCKTAIL". | as printed |
| **A-23** | Extras (p1) | VANILLA SYRUO, HAZELNUT SYRUO, CARAMELL POWDER, CHOCOLATA SAUCE | Spelling (SYRUP, CARAMEL, CHOCOLATE). | as printed |

### Photos

| ID | Item | Note |
|---|---|---|
| **P-01** | All 5 pizzas | Real SABROSO photos from `Raw Footage/WhatsApp Image 2026-01-06 …` were matched to pizzas **by looking at the toppings**: chicken + ranch drizzle → Chicken Ranch; tomato + basil → Margherita; pepperoni → Pepperoni; cheese only → Mixed Cheese; olives/onion/tomato → Tuna. Please confirm each match. |

---

## B. Structure decisions (not changes to content)

| ID | Decision |
|---|---|
| **G-01** | **Category order** follows the brief: Hot Drinks → … → Specialty Coffee → Extras. In the PDF, Extras is printed on page 1 under Hot Drinks. |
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
| Write-a-review URL | `https://search.google.com/local/writereview?placeid=ChIJLU7q-tM5WBQRVeSaFmJYE-A`. This is Google's documented format. It asks for a Google sign-in first (expected), so the final review box could not be opened without an account. **Owner: please open it once on your phone to confirm.** |

Note: the Google profile is titled **"SABROSO"** (not "SABROSO Lounge") and the address shows El-Basatin Sharkeya. If that is not your branch, tell us and the link will be replaced in `src/config/links.ts`.

---

## Owner sign-off

When an item above is confirmed or corrected, edit `src/data/menu.ts`. Remove its `audit: [...]` reference and run `npm run verify:menu`. The check will then report the edit as a deliberate difference from the old PDF. If a new PDF is issued, run `npm run verify:menu -- "path/to/new.pdf"` to list every difference.
