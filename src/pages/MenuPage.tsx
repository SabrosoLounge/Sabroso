import { useCallback, useDeferredValue, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { brand } from '../config/brand.ts'
import { features } from '../config/features.ts'
import { googleLinks, sitePaths } from '../config/links.ts'
import { GoogleG } from '../components/BrandIcon.tsx'
import { CategoryNav } from '../components/menu/CategoryNav.tsx'
import { CategorySection } from '../components/menu/CategorySection.tsx'
import { SearchResults } from '../components/menu/SearchResults.tsx'
import { getPhoto } from '../lib/images.ts'
import { currentYear } from '../lib/format.ts'
import { useDocumentMeta } from '../lib/useDocumentMeta.ts'
import { searchMenu, useMenu } from '../services/menuRepository.ts'

/** Distance from the top of the viewport at which a section counts as "current". */
const SPY_OFFSET = 220
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function MenuPage() {
  useDocumentMeta(brand.seo.menuTitle, brand.seo.menuDescription)
  const menu = useMenu()
  const { categories } = menu
  const totalItems = categories.reduce((n, c) => n + c.items.length, 0)
  const hero = getPhoto('neon-bull')

  const [activeId, setActiveId] = useState(categories[0]?.id ?? '')
  const [showTop, setShowTop] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const searching = searchOpen && deferredQuery.trim().length > 0
  const hits = searching ? searchMenu(menu, deferredQuery) : []

  const lockUntil = useRef(0)
  const pendingScroll = useRef<{ id: string; smooth: boolean } | null>(null)
  const searchInput = useRef<HTMLInputElement>(null)

  const scrollToCategory = useCallback((id: string, smooth: boolean) => {
    const el = document.getElementById(id)
    if (!el) return
    lockUntil.current = Date.now() + (smooth ? 900 : 100)
    setActiveId(id)
    el.scrollIntoView({ behavior: smooth && !reducedMotion() ? 'smooth' : 'auto', block: 'start' })
    history.replaceState(null, '', `#${id}`)
  }, [])

  const selectCategory = useCallback(
    (id: string) => {
      if (searchOpen) {
        // Sections render again after search closes; scroll once they exist.
        pendingScroll.current = { id, smooth: false }
        setQuery('')
        setSearchOpen(false)
        return
      }
      scrollToCategory(id, true)
    },
    [searchOpen, scrollToCategory],
  )

  // Deep links such as /menu#pizza (also used after leaving search).
  useEffect(() => {
    const hash = decodeURIComponent(window.location.hash.slice(1))
    if (hash && categories.some((c) => c.id === hash)) pendingScroll.current = { id: hash, smooth: false }
  }, [categories])

  useEffect(() => {
    if (searching || !pendingScroll.current) return
    const { id, smooth } = pendingScroll.current
    pendingScroll.current = null
    requestAnimationFrame(() => scrollToCategory(id, smooth))
  }, [searching, searchOpen, scrollToCategory])

  // Scroll spy + back-to-top visibility.
  useEffect(() => {
    if (searching) return
    let raf = 0
    const update = () => {
      setShowTop(window.scrollY > 900)
      if (Date.now() < lockUntil.current) return
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      let current = categories[0]?.id ?? ''
      if (atBottom) current = categories[categories.length - 1]?.id ?? current
      else {
        for (const c of categories) {
          const el = document.getElementById(c.id)
          if (el && el.getBoundingClientRect().top <= SPY_OFFSET) current = c.id
        }
      }
      setActiveId(current)
    }
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    update()
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [categories, searching])

  useEffect(() => {
    if (searchOpen) searchInput.current?.focus()
  }, [searchOpen])

  // Results start at the top of the page.
  useEffect(() => {
    if (searching) window.scrollTo(0, 0)
  }, [searching])

  const closeSearch = () => {
    setQuery('')
    setSearchOpen(false)
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-[max(2rem,env(safe-area-inset-bottom))]">
      {/* Top bar */}
      <header className="sticky top-0 z-40 -mx-5 flex h-14 items-center gap-2 border-b border-line bg-ink/90 px-3 backdrop-blur-xl">
        {searchOpen ? (
          <>
            <label className="flex h-10 flex-1 items-center gap-2 rounded-full border border-line-strong bg-surface px-4">
              <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-mute" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <span className="sr-only">Search the menu</span>
              <input
                ref={searchInput}
                type="search"
                inputMode="search"
                enterKeyHint="search"
                autoComplete="off"
                placeholder="Search drinks, desserts…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && closeSearch()}
                className="min-w-0 flex-1 bg-transparent text-[16px] text-bone placeholder:text-mute-2 focus:outline-none"
              />
            </label>
            <button type="button" onClick={closeSearch} className="h-10 rounded-full px-3 text-sm font-bold text-bone/90 hover:text-bone">
              Cancel
            </button>
          </>
        ) : (
          <>
            <Link to={sitePaths.home} className="press grid size-10 place-items-center rounded-full text-bone/90 hover:bg-surface hover:text-bone" aria-label="Back to SABROSO Lounge home">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m15 6-6 6 6 6" />
              </svg>
            </Link>
            <Link to={sitePaths.home} className="mx-auto" aria-label="SABROSO Lounge home">
              <img src={brand.logo.badge} alt={brand.logo.alt} width={40} height={40} className="size-10 rounded-full border border-brand/50" />
            </Link>
            {features.menuSearch ? (
              <button type="button" onClick={() => setSearchOpen(true)} className="press grid size-10 place-items-center rounded-full text-bone/90 hover:bg-surface hover:text-bone" aria-label="Search the menu">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </button>
            ) : (
              <span className="size-10" />
            )}
          </>
        )}
      </header>

      {searching ? (
        <main className="pt-5">
          <SearchResults hits={hits} query={deferredQuery} currency={menu.currency} onPickCategory={selectCategory} />
        </main>
      ) : (
        <>
          {/* Hero */}
          <section className="relative -mx-5 overflow-hidden" aria-labelledby="menu-title">
            {hero ? (
              <img src={hero.full} alt="" className="absolute inset-0 size-full object-cover object-[50%_35%] opacity-55" fetchPriority="high" />
            ) : null}
            <div className="absolute inset-0 bg-gradient-to-b from-ink/30 via-ink/60 to-ink" aria-hidden="true" />
            <div className="relative px-5 pt-14 pb-7">
              <p className="flex items-center gap-3 text-[0.68rem] font-bold uppercase tracking-[0.3em] text-bone/80">
                <span className="rule-red" aria-hidden="true" /> {brand.name}
              </p>
              <h1 id="menu-title" className="mt-2 font-display text-[3.4rem] leading-[0.95] font-semibold uppercase tracking-[0.04em]">
                The Menu
              </h1>
              <p className="mt-3 max-w-xs text-sm text-bone/75">
                {categories.length} categories · {totalItems} items · prices in EGP, VAT included
              </p>
            </div>
          </section>

          <CategoryNav categories={categories} activeId={activeId} onSelect={selectCategory} />

          <main className="mt-5 flex flex-col gap-9">
            {categories.map((c) => (
              <CategorySection key={c.id} category={c} currency={menu.currency} />
            ))}
          </main>
        </>
      )}

      {/* Footer */}
      <footer className="mt-10 flex flex-col items-center gap-5 text-center">
        <p className="w-full rounded-2xl border border-brand/40 bg-brand/10 px-5 py-4 text-sm font-semibold text-bone">{menu.taxNote}</p>
        <div className="flex w-full flex-col gap-2 sm:flex-row">
          <a
            href={googleLinks.writeReview}
            target="_blank"
            rel="noopener noreferrer"
            className="press flex flex-1 items-center justify-center gap-2 rounded-full border border-line bg-surface px-5 py-3.5 text-sm font-bold hover:border-line-strong"
          >
            <GoogleG className="size-5" /> Rate us on Google
          </a>
          <Link to={sitePaths.home} className="press flex flex-1 items-center justify-center gap-2 rounded-full border border-line bg-surface px-5 py-3.5 text-sm font-bold hover:border-line-strong">
            Follow SABROSO Lounge
          </Link>
        </div>
        <p className="text-xs text-mute-2">
          Photos are taken at SABROSO. Line drawings are illustrations.
          <br />© {currentYear} {brand.name}
        </p>
      </footer>

      {/* Back to top */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' })}
        className={`press fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 grid size-12 place-items-center rounded-full bg-brand text-white shadow-[0_10px_30px_-8px_rgb(200_20_30/0.9)] transition-opacity duration-300 ${
          showTop && !searching ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-label="Back to top"
        tabIndex={showTop ? 0 : -1}
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 19V5M6 11l6-6 6 6" />
        </svg>
      </button>
    </div>
  )
}
