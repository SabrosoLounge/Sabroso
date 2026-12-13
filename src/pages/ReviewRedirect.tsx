import { useEffect } from 'react'
import { googleLinks } from '../config/links.ts'
import { GoogleG } from '../components/BrandIcon.tsx'

/**
 * /review – used by the Google Reviews QR code.
 * In production the static dist/review/index.html (see vite.config.ts) redirects instantly;
 * this component covers the dev server and any host that serves the SPA shell instead.
 */
export function ReviewRedirect() {
  useEffect(() => {
    window.location.replace(googleLinks.writeReview)
  }, [])

  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <GoogleG className="mx-auto size-12" />
        <p className="mt-4 text-bone/85">Opening Google Reviews…</p>
        <a href={googleLinks.writeReview} className="mt-5 inline-block rounded-full bg-brand px-6 py-3 font-bold text-white">
          Continue to Google
        </a>
      </div>
    </main>
  )
}
