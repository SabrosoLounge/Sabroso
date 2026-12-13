/**
 * SABROSO MENU DATA — the only place where products and prices live.
 *
 * Source: "Update SABROSO Menu 12-2026 .pdf" (9 pages, Canva export), updated 2026-12-14.
 * Every name and price below matches the PDF exactly (checked automatically by
 * `npm run verify:menu`). Spelling is kept as printed; questions are logged in
 * MENU_AUDIT.md and referenced with `audit: ['A-xx']`.
 *
 * HOW TO EDIT
 *  - Change a price:   edit the number in sm(S, M) / m(M) / one(price).
 *  - Add an item:      add a line `item('NAME', sm(120, 130))` in the right category.
 *  - Hide an item:     item('NAME', one(100), { available: false })
 *  - Add a photo:      item('NAME', one(200), { image: 'photo-key' })  (see scripts/prepare-assets.mjs)
 *
 * Helpers:
 *  sm(s, m) → Small + Medium      m(x) → Medium only (Small printed as "-")
 *  one(x)   → single price, no size column
 */
import type { Menu, MenuCategory, MenuItem, PriceOption, IllustrationKey } from './menu.types.ts'

const sm = (s: number, mid: number): PriceOption[] => [
  { size: 'S', amount: s },
  { size: 'M', amount: mid },
]
const m = (mid: number): PriceOption[] => [{ size: 'M', amount: mid }]
const one = (amount: number): PriceOption[] => [{ size: null, amount }]

type ItemInput = Omit<MenuItem, 'id' | 'name' | 'prices'>
type ItemDraft = { name: string; prices: PriceOption[] } & ItemInput

const item = (name: string, prices: PriceOption[], extra: ItemInput = {}): ItemDraft => ({ name, prices, ...extra })

const slug = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

function category(
  meta: Omit<MenuCategory, 'items'> & { illustration: IllustrationKey },
  drafts: ItemDraft[],
): MenuCategory {
  const seen = new Map<string, number>()
  const items = drafts.map(({ name, prices, ...rest }) => {
    const base = `${meta.id}--${slug(name)}`
    const n = (seen.get(base) ?? 0) + 1
    seen.set(base, n)
    return { id: n === 1 ? base : `${base}-${n}`, name, prices, ...rest }
  })
  return { ...meta, items }
}

export const menu: Menu = {
  currency: 'EGP',
  taxNote: 'All prices include 14% VAT. Service charge is not included.',
  source: { file: 'Update SABROSO Menu 12-2026 .pdf', pages: 9, extractedOn: '2026-12-14' },
  categories: [
    category({ id: 'hot-drinks', title: 'Hot Drinks', pdfHeading: 'HOT DRINKS', pdfPage: 1, illustration: 'hot' }, [
      item('ESPRESSO', m(92)),
      item('ESPRESSO MACCHITO', m(95), { audit: ['A-01'] }),
      item('AMERICANO', sm(95, 110)),
      item('CAPPUCCINO', sm(125, 135)),
      item('CORTADO', m(100)),
      item('FLAT WHITE', m(120)),
      item('CAFE MOCHA', sm(135, 150)),
      item('WHITE MOCHA', sm(135, 155), { audit: ['A-02'] }),
      item('CAFE LATTE', sm(110, 135)),
      item('HAZELNUT LATTE', sm(140, 155)),
      item('SALTED CARAMEL LATTE', sm(140, 155)),
      item('CARAMEL LATTE', sm(140, 155)),
      item('VANILLA LATTE', sm(140, 155)),
      item('SPANISH LATTE', sm(140, 155)),
      item('LOTUS LATTE', sm(140, 155)),
      item('CARAMEL MACCHIATO', sm(140, 155)),
      item('BLACK FOREST', m(155)),
      item('PISTACHIO LATTE', sm(140, 155)),
      item('HOT CHOCOLATE', sm(140, 155)),
      item('WHITE MOCHA', sm(140, 155), { audit: ['A-02'] }),
    ]),

    category({ id: 'new-hot-drinks', title: 'New Hot Drinks', pdfHeading: 'NEW HOT DRINKS', pdfPage: 6, illustration: 'hot' }, [
      item('HOT CHOCOLATE MARSHMALLOW', sm(170, 185)),
      item('HOT SAHLAB ORIGINAL', sm(130, 150)),
      item('HOT SAHLAB PISTACHIO', sm(160, 180)),
      item('HOT SAHLAB LOTUS', sm(160, 180)),
      item('HOMOS EL SHAM', m(135), { audit: ['A-26'] }),
    ]),

    category({ id: 'tea', title: 'Tea', pdfHeading: 'TEA', pdfPage: 2, illustration: 'tea' }, [
      item('HOT APPLE CIDER', m(132), { audit: ['A-03'] }),
      item('BLACK TEA', m(85), { audit: ['A-03'] }),
      item('GREEN TEA', m(85), { audit: ['A-03'] }),
      item('EARL GREY', m(95), { audit: ['A-03'] }),
      item('TEA WITH MILK', m(100), { audit: ['A-03'] }),
      item('KETTLE MINT', m(180), { audit: ['A-03'] }),
      item('KETTLE CLOVE', m(200), { audit: ['A-03'] }),
      item('LETTLE CARDAMOM', m(220), { audit: ['A-03', 'A-04'] }),
      item('HERBS', m(95), { audit: ['A-03'] }),
    ]),

    category(
      { id: 'iced-coffee', title: 'Iced Coffee', pdfHeading: 'ICED COFFEE', pdfPage: 2, illustration: 'iced', cover: 'cold-drinks', coverFocus: '50% 62%' },
      [
        item('ICED AMERICANO', sm(110, 125)),
        item('ICED LATTE', sm(150, 165)),
        item('ICED SALTED CARAMELLATTE', sm(150, 165), { audit: ['A-05'] }),
        item('ICED HAZELNUT LATTE', sm(150, 165)),
        item('ICED CARAMEL LATTE', sm(150, 165)),
        item('ICED VANILLA LATTE', sm(150, 165)),
        item('ICED SPANISH LATTE', sm(150, 165)),
        item('ICED LOTUS LATTE', sm(150, 165)),
        item('ICED MOCHA', sm(150, 165)),
        item('ICED WHITE MOCHA', sm(150, 165)),
        item('ICED CARAMEL MACCHIATO', sm(150, 160)),
        item('ICED CHOCOLATE', sm(150, 165)),
        item('ICED WHITE CHOCOLATE', sm(150, 155)),
        item('ICED PISTACHIO LATTE', sm(150, 165)),
        item('COLD BREW', m(135)),
      ],
    ),

    category({ id: 'milk-blend', title: 'Milk Blend', pdfHeading: 'MILK BLEND', pdfPage: 3, illustration: 'milkBlend' }, [
      item('CARAMEL MILK BLEND', sm(140, 160)),
      item('VANILLA MILK BLEND', sm(140, 160)),
      item('STRAWBERRY MILH BLEND', sm(140, 160), { audit: ['A-06'] }),
      item('COCONUT MILK BLEND', sm(140, 160)),
      item('PEACH MILK BLEND', sm(140, 160)),
      item('LOTUS MILK BLEND', sm(140, 160), { audit: ['A-24'] }),
      item('CHOCOLATE CHIPS MILK BLEND', sm(140, 160)),
      item('MIX BERRIES MILK BLEND', sm(140, 160)),
      item('OREO MILK BLEND', m(160), { audit: ['A-24'] }),
      item('CHOCOLATE MILK BLEND', m(160), { audit: ['A-24'] }),
      item('PISTACHIO MILK BLEND', m(160), { audit: ['A-24'] }),
    ]),

    category({ id: 'frappuccino', title: 'Frappuccino', pdfHeading: 'FRAPPUCCINO', pdfPage: 3, illustration: 'frappe' }, [
      item('COFFEE FRAPPE', sm(140, 150)),
      item('CARAMEL FRAPPE', sm(140, 150)),
      item('MOCHA FRAPPE', sm(140, 150)),
      item('WHITE MOCHA FRAPPE', sm(140, 150)),
      item('CHOCOLATE CHIPS FRAPPE', sm(140, 150)),
      item('SPANISH FRAPPE', sm(140, 150)),
      item('PISTACHIO FRAPPE', sm(140, 150)),
      item('VANILLA FRAPPE', sm(140, 150)),
    ]),

    category({ id: 'soft-drinks', title: 'Soft Drinks', pdfHeading: 'SOFT DRINK', pdfPage: 3, illustration: 'softDrink' }, [
      item('RED BULL', one(115)),
      item('V7', one(80)),
      item('SPARKLING', one(70)),
      item('WATER MINRAL', one(20), { audit: ['A-07'] }),
    ]),

    category({ id: 'bakery', title: 'Bakery', pdfHeading: 'BAKERY', pdfPage: 4, illustration: 'bakery' }, [
      item('ALMOND CROISSANT', one(120)),
      item('CHEESE CROISSANT', one(115), { audit: ['A-08'] }),
      item('NUTELLA CROISSANT PASTRAMI', one(155), { audit: ['A-09'] }),
      item('CHEESE CROISSANT', one(115), { audit: ['A-08'] }),
      item('PISTACHIO CROISSANT', one(155)),
      item('PLAN CROISSANT', one(95), { audit: ['A-10'] }),
      item('ZAATAR CROISSANT', one(95)),
      item('LOTUS CROISSANT', one(155)),
    ]),

    category({ id: 'salads', title: 'Salads', pdfHeading: 'SALAD', pdfPage: 4, illustration: 'salad' }, [
      item('CHICKEN CEASARSALAD', one(180), { audit: ['A-11'] }),
      item('GREEK SALAD', one(155)),
      item('TUNA SALAD', one(175)),
    ]),

    category(
      { id: 'sandwiches', title: 'Sandwiches', pdfHeading: 'SANDWICHES', pdfPage: 4, illustration: 'sandwich', cover: 'sandwiches', coverFocus: '30% 82%' },
      [
        item('GRILL CHICKEN', one(175)),
        item('ROAST BEEF', one(175)),
        item('SMOKED TURKEY', one(175)),
        item('TUNA', one(175)),
      ],
    ),

    category({ id: 'pizza', title: 'Pizza', pdfHeading: 'PIZZA', pdfPage: 4, illustration: 'pizza' }, [
      item('MARGHERITA', one(215), { image: 'pizza-margherita', audit: ['P-01'] }),
      item('MIXED CHESSE', one(235), { image: 'pizza-mixed-cheese', audit: ['A-13', 'P-01'] }),
      item('PEPPERONI', one(215), { image: 'pizza-pepperoni', audit: ['P-01'] }),
      item('CHICKEN RANCH', one(235), { image: 'pizza-chicken-ranch', audit: ['P-01'] }),
      item('TUNA', one(215), { image: 'pizza-tuna', audit: ['P-01'] }),
    ]),

    category({ id: 'desserts', title: 'Desserts', pdfHeading: 'DESSERT', pdfPage: 5, illustration: 'dessert' }, [
      item('CHOCOLATE CHIP COOKIES', one(125)),
      item('BROWNIES', one(140)),
      item('CARROT CAKE', one(140)),
      item('OATMEAL COOKIES', one(125)),
      item('ÉCLAIR LOTUS', one(140), { audit: ['A-14'] }),
      item('ÉCLAIR STRAWBERRY', one(140), { audit: ['A-14'] }),
      item('ECLAIR CARAMEL', one(140), { audit: ['A-14'] }),
      item('ECLAIR CHOCOLATE', one(140), { audit: ['A-14'] }),
      item('ÉCLAIR COFFEE', one(140), { audit: ['A-14'] }),
      item('ÉCLAIR PISTACHIO', one(140), { audit: ['A-14'] }),
      item('HONEY CAKE', one(180)),
      item('SAN SEBASTIAN', one(150)),
      item('TIRAMISU CAKE', one(180)),
      item('FUDGE CAKE', one(150)),
      item('NUTELLA COOKIE', one(125)),
      item('LOTUS COOKIE', one(125)),
      item('PISTACHIO COOKIE', one(125)),
      item('BLUEBERRY COOKIE', one(125)),
      item('RASPBERRY COOKIE', one(125)),
      item('CARAMEL BROWNIE', one(140)),
      item('OREO BROWNIE', one(140)),
      item('CHOCO BERRY CAKE', one(190)),
      item('CHOCO CAKE', one(190)),
      item('CHOCO PISTACHIO CAKE', one(190)),
      item('COCONUT CAKE', one(190)),
    ]),

    category({ id: 'muffins', title: 'Muffins', pdfHeading: 'MUFFINS', pdfPage: 6, illustration: 'muffin' }, [
      item('BLUEBERRY MUFFINS', one(90)),
      item('CHOCOLATE MUFFINS', one(90)),
      item('VANILLA MUFFINS', one(90)),
    ]),

    category({ id: 'cheese-cake', title: 'Cheese Cake', pdfHeading: 'CHEESE CAKE', pdfPage: 6, illustration: 'cheesecake' }, [
      item('CHEESE CAKE PISTACHIO', one(170)),
      item('CHEESE CAKE OREO', one(170)),
      item('CHEESE CAKE NUTELLA', one(170)),
      item('CHEESE CAKE RASPBERRY', one(170)),
      item('CHEESE CAKE BLUEBERRY', one(170)),
      item('CHEESE CAKE CARAMEL', one(170)),
      item('CHEESE CAKE LOTUS', one(170)),
    ]),

    category(
      { id: 'can-milk-blend', title: 'Can Milk Blend', pdfHeading: 'CAN-MILK BLEND', pdfPage: 7, illustration: 'canMilkBlend' },
      [
        item('CARAMEL MILK BLEND', sm(170, 185)),
        item('CHOCOLATE CHIPS MILKBLEND', sm(170, 185), { audit: ['A-15'] }),
        item('CHOCOLATE MILK BLEND', sm(170, 185)),
        item('COCONUT MILK BLEND', sm(170, 185)),
        item('LOTUS MILK BLEND', sm(170, 185)),
        item('MIX BERRIES MILK BLEND', sm(170, 185), { audit: ['A-16'] }),
        item('OREO MILK BLEND', sm(170, 185)),
        item('PEACH MILK BLEND', sm(170, 185)),
        item('BERRY MILK BLEND', sm(170, 185), { audit: ['A-16'] }),
        item('VANILLA MILK BLEND', sm(170, 185)),
        item('PISTASHIO MILK BLEND', m(185), { audit: ['A-17', 'A-24'] }),
      ],
    ),

    category({ id: 'can-frappe', title: 'Can Frappe', pdfHeading: 'CAN-FRAPPE', pdfPage: 7, illustration: 'canFrappe' }, [
      item('CARAMEL FRAPPE', sm(170, 185)),
      item('CHOCOLATE CHIPS FRAPPE', sm(170, 185)),
      item('COFFEE FRAPPE', sm(150, 185), { audit: ['A-18'] }),
      item('MOCHA FRAPPE', sm(170, 185)),
      item('WHITE MOCHA FRAPPE', sm(170, 185)),
      item('SPANISH FRAPPE', sm(170, 185)),
      item('PISTASHIO FRAPPE', sm(170, 185), { audit: ['A-17'] }),
      item('VANILLA FRAPPE', sm(170, 185)),
    ]),

    category({ id: 'can-ice', title: 'Can Ice', pdfHeading: 'CAN-ICE', pdfPage: 8, illustration: 'canIce' }, [
      item('ICE-MOCHA', sm(170, 185)),
      item('ICE-WHITE MOCHA', sm(170, 185)),
      item('ICE-AMERICANO', sm(130, 145)),
      item('ICE-CARAMEL LATTE', sm(170, 185)),
      item('ICE-CARAMEL MACCHIATO', sm(170, 185)),
      item('ICE-HAZELNUT LATTE', sm(170, 185)),
      item('ICE-LATTE', sm(170, 185)),
      item('ICE-LOTUS LATTE', sm(170, 185)),
      item('ICE-SALTED CARAMEL LATTE', sm(170, 185)),
      item('ICE-SPANISH LATTE', sm(170, 185)),
      item('ICE-VANILLA LATTE', sm(170, 185)),
      item('ICE-PISTACHIO LATTE', sm(170, 185)),
      item('ICE-CHOCOLATE', sm(170, 175), { audit: ['A-19'] }),
      item('MOJITIO BLUEBERRY', m(165), { audit: ['A-20'] }),
      item('MOJITIO CLASSIC', m(135), { audit: ['A-20'] }),
      item('MOJITIO MIX BERRIES', m(165), { audit: ['A-20'] }),
      item('MOJITIO PASSION', m(165), { audit: ['A-20'] }),
      item('MOJITIO RED BULL', m(170), { audit: ['A-20'] }),
      item('MOJITIO STRAWBERRY', m(170), { audit: ['A-20'] }),
      item('MOJITIO RASBERRY', m(170), { audit: ['A-20'] }),
    ]),

    category({ id: 'can-juice', title: 'Can Juice', pdfHeading: 'CAN-JUICE', pdfPage: 8, illustration: 'canJuice' }, [
      item('GUAVA', one(160), { audit: ['A-21'] }),
      item('STRAWBERRY', one(160), { audit: ['A-21'] }),
      item('ORANGE', one(160), { audit: ['A-21'] }),
      item('MANGO', one(160), { audit: ['A-21'] }),
      item('PASSION COCKTEL', one(160), { audit: ['A-21', 'A-22'] }),
    ]),

    category({ id: 'turkish-coffee', title: 'Turkish Coffee', pdfHeading: 'TURKISH COFFEE', pdfPage: 9, illustration: 'turkish' }, [
      item('FRENCH COFFEE', m(100)),
      item('TURKISH COFFEE', sm(70, 85), { audit: ['A-25'] }),
      item('TURKISH COFFEE HERBS', sm(75, 90), { audit: ['A-25'] }),
    ]),

    category(
      { id: 'coffee-beans-packs', title: 'Coffee Beans Packs', pdfHeading: 'COFFEE BEANS PACKS', pdfPage: 9, illustration: 'beans' },
      [
        item('BRAZILIAN 250 GM', one(450)),
        item('COLOMBIAN 250 GM', one(550)),
        item('GUATEMALA 250 GM', one(550)),
        item('HOUSE BLEND 250 GM', one(500)),
        item('PERU 250 GM TURKISH', one(550)),
        item('BLENDED 250 GM TURKISH', one(450)),
        item('PLAIN 250 GM', one(400)),
      ],
    ),

    category({ id: 'specialty-coffee', title: 'Specialty Coffee', pdfHeading: 'SPECIALTY COFFEE', pdfPage: 9, illustration: 'specialty' }, [
      item('AERO PRESS', one(125)),
      item('CHEMEX', one(125)),
      item('SYPHON', one(125)),
      item('V60', one(125)),
    ]),

    // Printed on page 1 under Hot Drinks, in three columns (read top-to-bottom, left column first).
    category({ id: 'extras', title: 'Extras', pdfHeading: 'EXTRAS', pdfPage: 1, illustration: 'extras' }, [
      item('COFFEE SHOT', one(35)),
      item('ALMOND MILK', one(35)),
      item('COCONUT MILK', one(35)),
      item('EXTRA MILK', one(35)),
      item('WHIPPED CREAM', one(35)),
      item('VANILLA SYRUO', one(35), { audit: ['A-23'] }),
      item('HAZELNUT SYRUO', one(35), { audit: ['A-23'] }),
      item('CARAMEL SYRUP', one(35)),
      item('LOTUS BUTTER', one(35)),
      item('NUTELLA', one(35)),
      item('CARAMELL POWDER', one(35), { audit: ['A-23'] }),
      item('VANILLA POWDER', one(35)),
      item('CARAMEL SAUCE', one(35)),
      item('CHOCOLATA SAUCE', one(35), { audit: ['A-23'] }),
      item('STRAWBERRY SAUCE', one(35)),
    ]),
  ],
}
