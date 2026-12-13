import { Link } from 'react-router-dom'
import { brand } from '../config/brand.ts'
import { sitePaths } from '../config/links.ts'
import { useDocumentMeta } from '../lib/useDocumentMeta.ts'

export function NotFound() {
  useDocumentMeta(`Page not found – ${brand.name}`)
  return (
    <main className="mx-auto grid min-h-dvh max-w-sm place-items-center px-6 text-center">
      <div>
        <img src={brand.logo.badge} alt={brand.logo.alt} width={96} height={96} className="mx-auto size-24 rounded-full border border-brand/50" />
        <h1 className="mt-6 font-display text-3xl uppercase tracking-[0.06em]">Page not found</h1>
        <p className="mt-2 text-mute">This page doesn’t exist, but our coffee does.</p>
        <div className="mt-6 flex justify-center gap-2">
          <Link to={sitePaths.menu} className="rounded-full bg-brand px-5 py-3 text-sm font-bold text-white">
            View menu
          </Link>
          <Link to={sitePaths.home} className="rounded-full border border-line px-5 py-3 text-sm font-bold">
            Home
          </Link>
        </div>
      </div>
    </main>
  )
}
