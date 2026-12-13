/**
 * Resolves a photo key from the menu data (e.g. 'pizza-margherita') to the optimized,
 * fingerprinted WebP file produced by `npm run assets` in src/assets/photos.
 */
const files = import.meta.glob<string>('../assets/photos/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

const byName = new Map<string, string>()
for (const [path, url] of Object.entries(files)) {
  byName.set(path.split('/').pop()!.replace(/\.webp$/, ''), url)
}

export interface Photo {
  full: string
}

export function getPhoto(key: string | undefined): Photo | undefined {
  if (!key) return undefined
  const full = byName.get(key)
  if (!full) {
    if (import.meta.env.DEV) console.warn(`[menu] photo "${key}" not found in src/assets/photos`)
    return undefined
  }
  return { full }
}
