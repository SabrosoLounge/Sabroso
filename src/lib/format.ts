import type { MenuCategory, PriceOption, SizeCode } from '../data/menu.types.ts'

/** Evaluated once at load (footer copyright). */
export const currentYear = new Date().getFullYear()

/** True when any item in the category has S/M prices – the list then shows size columns. */
export const isSized = (c: MenuCategory) => c.items.some((i) => i.prices.some((p) => p.size !== null))

export const sizeNames: Record<SizeCode, string> = { S: 'Small', M: 'Medium' }

/** "130" – amounts are whole EGP on the SABROSO menu. */
export const formatAmount = (amount: number) => amount.toLocaleString('en-US')

/** Accessible price description, e.g. "Small 130 EGP, Medium 135 EGP". */
export function describePrices(prices: PriceOption[], currency: string) {
  return prices
    .map((p) => `${p.size ? `${sizeNames[p.size]} ` : ''}${formatAmount(p.amount)} ${currency}`)
    .join(', ')
}

export const priceFor = (prices: PriceOption[], size: SizeCode | null) => prices.find((p) => p.size === size)
