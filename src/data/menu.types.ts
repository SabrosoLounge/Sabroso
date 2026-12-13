/**
 * Menu data model.
 *
 * Designed so future features (ordering, add-ons, POS sync, admin editing) can extend
 * these types without changing the current UI. Optional fields marked "future" are
 * not used yet.
 */

/** Size codes as printed on the SABROSO menu (S = Small, M = Medium). */
export type SizeCode = 'S' | 'M'

export interface PriceOption {
  /** null = the item has one price with no size column (e.g. bakery, pizza). */
  size: SizeCode | null
  /** Price in EGP, VAT included, exactly as printed. */
  amount: number
}

/** Line-art illustration used when there is no real product photo. */
export type IllustrationKey =
  | 'hot'
  | 'tea'
  | 'iced'
  | 'milkBlend'
  | 'frappe'
  | 'softDrink'
  | 'bakery'
  | 'salad'
  | 'sandwich'
  | 'pizza'
  | 'dessert'
  | 'muffin'
  | 'cheesecake'
  | 'canMilkBlend'
  | 'canFrappe'
  | 'canIce'
  | 'canJuice'
  | 'turkish'
  | 'beans'
  | 'specialty'
  | 'extras'

export interface MenuItem {
  /** Stable unique id: `<category-id>--<slug>` (+ `-2` for a repeated name). */
  id: string
  /** Name exactly as printed in the source PDF. Do not "fix" without owner approval. */
  name: string
  prices: PriceOption[]
  /** Key of a real SABROSO photo in src/assets/photos (without extension). */
  image?: string
  /** false hides the item from the menu without deleting it. Default: true. */
  available?: boolean
  /** Internal only (never shown to customers): id of the entry in MENU_AUDIT.md. */
  audit?: string[]
  /** future: short description shown on an item detail sheet. */
  description?: string
  /** future: code of the matching product in the POS system. */
  posCode?: string
}

export interface MenuCategory {
  id: string
  /** Display title. */
  title: string
  /** Heading exactly as printed in the PDF. */
  pdfHeading: string
  /** 1-based page of the source PDF. */
  pdfPage: number
  illustration: IllustrationKey
  /** Optional real photo key used as the category banner. */
  cover?: string
  /** CSS object-position for the banner crop, e.g. '50% 85%'. Default: centre. */
  coverFocus?: string
  items: MenuItem[]
}

export interface Menu {
  currency: 'EGP'
  /** Footer note shown under the menu. */
  taxNote: string
  source: {
    file: string
    pages: number
    extractedOn: string
  }
  categories: MenuCategory[]
}
