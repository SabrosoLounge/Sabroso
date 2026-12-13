/**
 * Single access point for menu data.
 *
 * Today it reads the static file src/data/menu.ts (bundled, works offline, instant).
 * Later, an admin dashboard or POS sync can replace the body of `loadMenu()` with an
 * API call; components that use `useMenu()` won't need to change.
 */
import { menu as staticMenu } from '../data/menu.ts'
import type { Menu, MenuCategory, MenuItem } from '../data/menu.types.ts'

/** Removes items marked `available: false` and categories left empty. */
function visible(menu: Menu): Menu {
  return {
    ...menu,
    categories: menu.categories
      .map((c) => ({ ...c, items: c.items.filter((i) => i.available !== false) }))
      .filter((c) => c.items.length > 0),
  }
}

const current = visible(staticMenu)

/** Synchronous access (static data). */
export function useMenu(): Menu {
  return current
}

/** Async-shaped loader for future remote sources. */
export async function loadMenu(): Promise<Menu> {
  return current
}

export interface SearchHit {
  category: MenuCategory
  item: MenuItem
}

const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

/** Case- and accent-insensitive search over item and category names. */
export function searchMenu(menu: Menu, query: string): SearchHit[] {
  const words = normalize(query).split(' ').filter(Boolean)
  if (!words.length) return []
  const hits: SearchHit[] = []
  for (const category of menu.categories) {
    const catText = normalize(category.title)
    for (const item of category.items) {
      const text = `${normalize(item.name)} ${catText}`
      if (words.every((w) => text.includes(w))) hits.push({ category, item })
    }
  }
  return hits
}
