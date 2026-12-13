import type { SearchHit } from '../../services/menuRepository.ts'
import { isSized } from '../../lib/format.ts'
import { MenuItemRow } from './MenuItemRow.tsx'

export function SearchResults({ hits, query, currency, onPickCategory }: { hits: SearchHit[]; query: string; currency: string; onPickCategory: (id: string) => void }) {
  if (!hits.length) {
    return (
      <div className="rounded-3xl border border-line bg-surface/70 px-6 py-12 text-center">
        <p className="font-display text-xl uppercase tracking-[0.06em]">No matches</p>
        <p className="mt-2 text-sm text-mute">Nothing on the menu matches “{query}”. Try another word.</p>
      </div>
    )
  }
  return (
    <div className="rounded-3xl border border-line bg-surface/70 backdrop-blur-sm">
      <p className="border-b border-line px-4 py-3 text-xs font-bold uppercase tracking-[0.18em] text-mute" role="status">
        {hits.length} {hits.length === 1 ? 'result' : 'results'}
      </p>
      <ul className="divide-y divide-line">
        {hits.map(({ item, category }) => (
          <MenuItemRow
            key={item.id}
            item={item}
            sized={isSized(category)}
            currency={currency}
            meta={category.title}
          />
        ))}
      </ul>
      <div className="flex flex-wrap gap-2 border-t border-line px-4 py-3">
        {[...new Map(hits.map((h) => [h.category.id, h.category])).values()].map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => onPickCategory(c.id)}
            className="rounded-full border border-line px-3 py-1.5 text-xs font-bold uppercase tracking-[0.08em] text-mute hover:border-line-strong hover:text-bone"
          >
            Go to {c.title}
          </button>
        ))}
      </div>
    </div>
  )
}
