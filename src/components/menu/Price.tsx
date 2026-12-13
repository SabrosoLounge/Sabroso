import type { PriceOption } from '../../data/menu.types.ts'
import { describePrices, formatAmount, priceFor } from '../../lib/format.ts'

/** Right-aligned price column(s). Sized categories always show the S and M columns so rows line up. */
export function Price({ prices, sized, currency }: { prices: PriceOption[]; sized: boolean; currency: string }) {
  const label = describePrices(prices, currency)

  if (!sized) {
    const p = prices[0]
    return (
      <span className="flex shrink-0 items-baseline gap-1" aria-label={label}>
        <span className="font-display text-[1.15rem] font-medium tabular-nums text-bone" aria-hidden="true">
          {formatAmount(p.amount)}
        </span>
        <span className="text-[0.62rem] font-bold tracking-wider text-mute-2" aria-hidden="true">
          EGP
        </span>
      </span>
    )
  }

  const s = priceFor(prices, 'S')
  const m = priceFor(prices, 'M')
  return (
    <span className="flex shrink-0 items-baseline" aria-label={label}>
      <span className={`w-13 text-right font-display text-[1.05rem] tabular-nums ${s ? 'text-bone/80' : 'text-mute-2'}`} aria-hidden="true">
        {s ? formatAmount(s.amount) : '–'}
      </span>
      <span className="w-14 text-right font-display text-[1.15rem] font-medium tabular-nums text-bone" aria-hidden="true">
        {m ? formatAmount(m.amount) : '–'}
      </span>
    </span>
  )
}

/** Column legend shown above sized item lists. */
export function SizeLegend() {
  return (
    <div className="flex items-baseline justify-end text-[0.62rem] font-bold uppercase tracking-[0.16em] text-mute-2" aria-hidden="true">
      <span className="w-13 text-right">Small</span>
      <span className="w-14 text-right text-brand-hot">Medium</span>
    </div>
  )
}
