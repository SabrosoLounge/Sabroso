import type { MenuItem } from '../../data/menu.types.ts'
import { Price } from './Price.tsx'

export function MenuItemRow({ item, sized, currency, meta }: { item: MenuItem; sized: boolean; currency: string; meta?: string }) {
  return (
    <li className="flex items-center gap-3 px-4 py-3.5">
      <div className="min-w-0 flex-1">
        <p className="font-display text-[1.02rem] leading-snug font-normal uppercase tracking-[0.05em] text-bone">{item.name}</p>
        {meta ? <p className="mt-0.5 text-xs text-mute-2">{meta}</p> : null}
      </div>
      <Price prices={item.prices} sized={sized} currency={currency} />
    </li>
  )
}
