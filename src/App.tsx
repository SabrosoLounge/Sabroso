import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { sitePaths } from './config/links.ts'
import { LandingPage } from './pages/LandingPage.tsx'
import { MenuPage } from './pages/MenuPage.tsx'
import { NotFound } from './pages/NotFound.tsx'
import { ReviewRedirect } from './pages/ReviewRedirect.tsx'

// Loyalty pages load on demand, so the landing page and menu stay as light as before.
const JoinPage = lazy(() => import('./loyalty/pages/JoinPage.tsx').then((m) => ({ default: m.JoinPage })))
const CardPage = lazy(() => import('./loyalty/pages/CardPage.tsx').then((m) => ({ default: m.CardPage })))
const StaffPage = lazy(() => import('./loyalty/pages/StaffPage.tsx').then((m) => ({ default: m.StaffPage })))
const AdminPage = lazy(() => import('./loyalty/pages/AdminPage.tsx').then((m) => ({ default: m.AdminPage })))

const Loading = () => (
  <div className="grid min-h-dvh place-items-center">
    <span className="size-8 animate-spin rounded-full border-2 border-brand border-t-transparent" aria-label="Loading" />
  </div>
)

/** Start each page at the top (unless a #section is requested). */
function ScrollReset() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export default function App() {
  return (
    <>
      <div className="smoke" aria-hidden="true" />
      <ScrollReset />
      <Suspense fallback={<Loading />}>
      <Routes>
        <Route path={sitePaths.home} element={<LandingPage />} />
        <Route path={sitePaths.menu} element={<MenuPage />} />
        <Route path={sitePaths.review} element={<ReviewRedirect />} />
        <Route path={sitePaths.loyalty} element={<JoinPage />} />
        <Route path={sitePaths.card} element={<CardPage />} />
        <Route path={`${sitePaths.card}/:token`} element={<CardPage />} />
        <Route path={sitePaths.staff} element={<StaffPage />} />
        <Route path={`${sitePaths.staffCard}/:token`} element={<StaffPage />} />
        <Route path={sitePaths.admin} element={<AdminPage />} />
        {/* future: /order, /cart – see docs/ARCHITECTURE.md */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
    </>
  )
}
