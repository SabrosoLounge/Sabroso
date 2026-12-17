import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { sitePaths } from '../../config/links.ts'
import { useDocumentMeta } from '../../lib/useDocumentMeta.ts'
import { ApiError, loyaltyApi, savedCard, staffCardUrl, type PublicCard } from '../api.ts'
import { fmtDate, fmtNum, useLang } from '../i18n.ts'
import { Button, LoyaltyShell, Notice, Panel, QrCode, StampGrid } from '../ui.tsx'

const POLL_MS = 8000

/** Points "Add to Home Screen" / "Install" at the card instead of the home page. */
function useCardManifest() {
  useEffect(() => {
    const link = document.querySelector<HTMLLinkElement>('link[rel="manifest"]')
    if (!link) return
    const before = link.getAttribute('href')
    link.setAttribute('href', '/card.webmanifest')
    return () => {
      if (before) link.setAttribute('href', before)
    }
  }, [])
}

/** /card/:token – the customer's personal stamp card. /card alone opens the card saved on this phone. */
export function CardPage() {
  const { token } = useParams()
  const saved = savedCard.get()
  if (!token) return saved ? <Navigate to={`${sitePaths.card}/${saved}`} replace /> : <Navigate to={sitePaths.loyalty} replace />
  return <Card token={token} key={token} />
}

function Card({ token }: { token: string }) {
  const { lang, t } = useLang()
  useDocumentMeta(`${t.programName} – SABROSO Lounge`)
  useCardManifest()
  const navigate = useNavigate()
  const welcome = (useLocation().state as { welcome?: boolean } | null)?.welcome
  const [card, setCard] = useState<PublicCard | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [flash, setFlash] = useState<string | null>(null)
  const previous = useRef<PublicCard | null>(null)

  const load = useCallback(async () => {
    try {
      const { card: next } = await loyaltyApi.card(token)
      const prev = previous.current
      if (prev) {
        if (next.stamps > prev.stamps) setFlash(t.stampAdded)
        else if (next.rewardsRedeemed > prev.rewardsRedeemed) setFlash(t.rewardRedeemed)
      }
      previous.current = next
      setCard(next)
      setError(null)
      savedCard.set(token) // opened from a restore link → remember it on this phone
    } catch (e) {
      const code = e instanceof ApiError ? e.code : 'server_error'
      setError(code)
      if (code === 'card_not_found' && savedCard.get() === token) savedCard.clear()
    }
  }, [token, t])

  useEffect(() => {
    // Fetch the card when the page opens, then poll while it is on screen.
    // oxlint-disable-next-line react/set-state-in-effect
    void load()
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') void load()
    }, POLL_MS)
    const onShow = () => document.visibilityState === 'visible' && void load()
    document.addEventListener('visibilitychange', onShow)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onShow)
    }
  }, [load])

  useEffect(() => {
    if (!flash) return
    const id = window.setTimeout(() => setFlash(null), 6000)
    return () => window.clearTimeout(id)
  }, [flash])

  function removeFromPhone() {
    if (!window.confirm(t.confirmRemove)) return
    savedCard.clear()
    navigate(sitePaths.loyalty, { replace: true })
  }

  if (error === 'card_not_found') {
    return (
      <LoyaltyShell title={t.programShort}>
        <div className="mt-16 text-center">
          <p className="font-display text-2xl uppercase">{t.cardMissing}</p>
          <p className="mt-2 text-mute">{t.cardMissingHint}</p>
          <Link to={sitePaths.loyalty} className="mt-6 inline-flex h-13 items-center rounded-2xl bg-brand px-6 font-bold text-white">
            {t.joinNow}
          </Link>
        </div>
      </LoyaltyShell>
    )
  }

  const toGo = card ? Math.max(card.goal - card.stamps, 0) : 0

  return (
    <LoyaltyShell title={t.programShort}>
      {error ? (
        <div className="mt-4">
          <Notice tone="error">
            {t.errors[error] ?? t.errors.server_error}{' '}
            <button type="button" className="font-bold underline" onClick={() => void load()}>
              {t.refresh}
            </button>
          </Notice>
        </div>
      ) : null}

      {!card ? (
        <div className="mt-24 grid place-items-center text-mute">
          <span className="size-8 animate-spin rounded-full border-2 border-brand border-t-transparent" aria-label={t.loading} />
        </div>
      ) : (
        <>
          <section
            className={`rise relative mt-4 overflow-hidden rounded-[1.75rem] border p-5 ${
              card.rewardReady
                ? 'border-white/40 bg-gradient-to-br from-brand via-[#a20f18] to-brand-deep shadow-[0_24px_60px_-24px_rgb(200_20_30/0.9)]'
                : 'border-brand/40 bg-gradient-to-br from-brand/30 via-surface to-surface'
            }`}
          >
            <div className="pointer-events-none absolute -top-16 -end-12 size-48 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
            <p className="relative text-[0.7rem] font-bold uppercase tracking-[0.28em] text-white/75">{t.programName}</p>
            <h1 className="relative mt-1 truncate font-display text-[1.9rem] leading-tight font-semibold">{t.hello(card.name)}</h1>
            <div className="relative mt-5">
              <StampGrid stamps={card.stamps} goal={card.goal} />
            </div>
            {card.rewardReady ? (
              <div className="relative mt-5">
                <p className="font-display text-2xl font-semibold uppercase">{t.rewardReadyTitle}</p>
                <p className="mt-1 text-white/85">{t.rewardReadyText}</p>
              </div>
            ) : (
              <div className="relative mt-5">
                <p className="font-display text-xl font-semibold">{t.stampsOf(card.stamps)}</p>
                <p className="mt-0.5 text-sm text-bone/80">{t.toGo(toGo)}</p>
              </div>
            )}
          </section>

          {welcome || flash ? (
            <div className="mt-4">
              <Notice tone="ok">{flash ?? t.welcome}</Notice>
            </div>
          ) : null}

          <Panel className="rise mt-4 text-center">
            <p className="font-display text-lg font-semibold uppercase tracking-[0.06em]">{t.showQr}</p>
            <QrCode value={staffCardUrl(token)} label={t.showQr} className="mx-auto mt-4 w-full max-w-[17rem] p-1" />
            <p className="mt-3 text-sm text-mute">{t.showQrHint}</p>
          </Panel>

          <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[
              [t.lastVisit, fmtDate(lang, card.lastVisit)],
              [t.rewardsEarned, fmtNum(lang, card.rewardsRedeemed)],
              [t.memberSince, fmtDate(lang, card.memberSince)],
            ].map(([k, v]) => (
              <div key={k} className="rounded-2xl border border-line bg-surface/70 px-2 py-3">
                <dt className="text-[0.7rem] text-mute">{k}</dt>
                <dd className="mt-1 text-sm font-bold">{v}</dd>
              </div>
            ))}
          </dl>

          <details className="mt-4 rounded-2xl border border-line bg-surface/70 p-4 text-sm">
            <summary className="cursor-pointer font-bold">{t.addToHome}</summary>
            <ul className="mt-3 space-y-2 text-bone/85">
              <li>{t.addIos}</li>
              <li>{t.addAndroid}</li>
              <li className="text-mute">{t.addTip}</li>
            </ul>
          </details>

          <div className="mt-6 flex flex-col items-center gap-3">
            <Button variant="ghost" onClick={() => void load()} className="h-11 text-sm">
              {t.refresh}
            </Button>
            <button type="button" onClick={removeFromPhone} className="text-xs text-mute-2 underline underline-offset-4 hover:text-mute">
              {t.notMine}
            </button>
            <p className="text-xs text-mute-2" dir="ltr">
              {card.mobile}
            </p>
          </div>
        </>
      )}
    </LoyaltyShell>
  )
}
