import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { sitePaths } from './config/links.ts'
import { LandingPage } from './pages/LandingPage.tsx'
import { MenuPage } from './pages/MenuPage.tsx'
import { NotFound } from './pages/NotFound.tsx'
import { ReviewRedirect } from './pages/ReviewRedirect.tsx'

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
      <Routes>
        <Route path={sitePaths.home} element={<LandingPage />} />
        <Route path={sitePaths.menu} element={<MenuPage />} />
        <Route path={sitePaths.review} element={<ReviewRedirect />} />
        {/* future: /order, /cart, /admin – see docs/ARCHITECTURE.md */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
