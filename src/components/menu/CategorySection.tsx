import type { MenuCategory } from '../../data/menu.types.ts'
import { isSized } from '../../lib/format.ts'
import { getPhoto } from '../../lib/images.ts'
import { CategoryIllustration } from '../CategoryIllustration.tsx'
import { MenuItemRow } from './MenuItemRow.tsx'
import { PhotoItemCard } from './PhotoItemCard.tsx'
import { SizeLegend } from './Price.tsx'

export function CategorySection({ category, currency }: { category: MenuCategory; currency: string }) {
  const sized = isSized(category)
  const cover = getPhoto(category.cover)
  const withPhoto = category.items.map((item) => ({ item, photo: getPhoto(item.image) }))
  const photoItems = withPhoto.filter((x) => x.photo)
  const listItems = withPhoto.filter((x) => !x.photo).map((x) => x.item)
  const titleId = `${category.id}-title`

  return (
    <section id={category.id} aria-labelledby={titleId} className="scroll-mt-[7.75rem]">
      {/* Banner */}
      <div className="relative isolate flex min-h-[6.5rem] items-end overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-surface-2 via-surface to-ink-2 p-5">
        {cover ? (
          <>
            <img
              src={cover.full}
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute inset-0 -z-10 size-full object-cover"
              style={{ objectPosition: category.coverFocus ?? 'center' }}
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/75 to-ink/10" />
          </>
        ) : (
          <>
            <div className="absolute -right-8 -bottom-10 -z-10 size-44 rounded-full bg-brand/20 blur-2xl" aria-hidden="true" />
            <CategoryIllustration name={category.illustration} className="absolute right-3 bottom-1/2 size-[5.5rem] translate-y-1/2 text-bone/80" />
          </>
        )}
        <div>
          <p className="text-[0.62rem] font-bold uppercase tracking-[0.3em] text-brand-hot">
            {category.items.length} {category.items.length === 1 ? 'item' : 'items'}
          </p>
          <h2 id={titleId} className="mt-1 font-display text-[1.85rem] leading-none font-semibold uppercase tracking-[0.05em] text-bone">
            {category.title}
          </h2>
        </div>
      </div>

      {photoItems.length > 0 ? (
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photoItems.map(({ item, photo }) => (
            <PhotoItemCard key={item.id} item={item} photo={photo!} currency={currency} />
          ))}
        </ul>
      ) : null}

      {listItems.length > 0 ? (
        <div className="mt-3 rounded-3xl border border-line bg-surface/70 backdrop-blur-sm">
          {sized ? (
            <div className="border-b border-line px-4 pt-3 pb-2">
              <SizeLegend />
            </div>
          ) : null}
          <ul className="divide-y divide-line">
            {listItems.map((item) => (
              <MenuItemRow key={item.id} item={item} sized={sized} currency={currency} />
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  )
}
