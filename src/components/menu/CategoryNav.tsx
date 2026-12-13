import { useEffect, useRef } from 'react'
import type { MenuCategory } from '../../data/menu.types.ts'
import { CategoryIllustration } from '../CategoryIllustration.tsx'

interface Props {
  categories: MenuCategory[]
  activeId: string
  onSelect: (id: string) => void
}

/** Sticky, horizontally scrolling category chips (thumb-friendly). */
export function CategoryNav({ categories, activeId, onSelect }: Props) {
  const scroller = useRef<HTMLDivElement>(null)

  // Keep the active chip centred in the strip. Instant on purpose: Chrome cancels a
  // smooth page scroll if another element starts a smooth scroll at the same time.
  useEffect(() => {
    const box = scroller.current
    const chip = box?.querySelector<HTMLElement>(`[data-cat="${activeId}"]`)
    if (!box || !chip) return
    box.scrollLeft = chip.offsetLeft - box.clientWidth / 2 + chip.clientWidth / 2
  }, [activeId])

  return (
    <nav aria-label="Menu categories" className="sticky top-14 z-30 -mx-5 border-b border-line bg-ink/85 backdrop-blur-xl">
      <div ref={scroller} className="no-scrollbar flex gap-2 overflow-x-auto scroll-px-5 px-5 py-3">
        {categories.map((c) => {
          const active = c.id === activeId
          return (
            <a
              key={c.id}
              href={`#${c.id}`}
              data-cat={c.id}
              aria-current={active ? 'true' : undefined}
              onClick={(e) => {
                e.preventDefault()
                onSelect(c.id)
              }}
              className={`flex shrink-0 items-center gap-2 rounded-full border py-2 pr-4 pl-2.5 text-[0.8rem] font-bold uppercase tracking-[0.08em] transition-colors duration-300 ${
                active
                  ? 'border-brand bg-brand text-white shadow-[0_6px_20px_-6px_rgb(200_20_30/0.7)]'
                  : 'border-line bg-surface text-bone/80 hover:border-line-strong hover:text-bone'
              }`}
            >
              <CategoryIllustration
                name={c.illustration}
                className={`size-5 ${active ? 'text-white [&_.accent]:text-white' : 'text-bone/70'}`}
              />
              {c.title}
            </a>
          )
        })}
      </div>
    </nav>
  )
}
