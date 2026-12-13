import type { MenuItem } from '../../data/menu.types.ts'
import { describePrices, formatAmount } from '../../lib/format.ts'
import type { Photo } from '../../lib/images.ts'

/** Feature card for items that have a real SABROSO photo. */
export function PhotoItemCard({ item, photo, currency }: { item: MenuItem; photo: Photo; currency: string }) {
  const multi = item.prices.length > 1
  return (
    <li className="group relative overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="aspect-[4/3] overflow-hidden">
        <img
          src={photo.full}
          alt={`${item.name} at SABROSO`}
          loading="lazy"
          decoding="async"
          width={960}
          height={720}
          className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
      </div>
      <div className="flex items-end justify-between gap-2 p-3">
        <p className="font-display text-[0.98rem] leading-tight uppercase tracking-[0.05em] text-bone">{item.name}</p>
        <p className="shrink-0 text-right" aria-label={describePrices(item.prices, currency)}>
          {multi ? (
            <span aria-hidden="true" className="font-display text-sm text-bone/85">
              {item.prices.map((p) => `${p.size ?? ''} ${formatAmount(p.amount)}`).join(' · ')}
            </span>
          ) : (
            <span aria-hidden="true" className="inline-flex items-baseline gap-1 rounded-full bg-brand px-2.5 py-0.5">
              <span className="font-display text-base font-medium text-white tabular-nums">{formatAmount(item.prices[0].amount)}</span>
              <span className="text-[0.58rem] font-bold text-white/80">EGP</span>
            </span>
          )}
        </p>
      </div>
    </li>
  )
}
