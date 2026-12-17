import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { loyaltyRules } from '../../config/loyalty.ts'
import { sitePaths } from '../../config/links.ts'
import { useDocumentMeta } from '../../lib/useDocumentMeta.ts'
import { ApiError, customerCardUrl, loyaltyApi, savedSession, type Session, type StaffCard } from '../api.ts'
import { fmtNum, fmtTime, useLang } from '../i18n.ts'
import { Button, Field, LoyaltyShell, Notice, Panel, QrCode, StampGrid } from '../ui.tsx'

const UNDO_MINUTES = 15
const codeOf = (e: unknown) => (e instanceof ApiError ? e.code : 'server_error')

/** Staff PIN / admin password form. Used by the cashier and admin pages. */
export function SecretLogin({ role, onSession }: { role: Session['role']; onSession: (s: Session) => void }) {
  const { t } = useLang()
  const [secret, setSecret] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const s = await loyaltyApi.login(role, secret)
      savedSession.set(s)
      onSession(s)
    } catch (err) {
      setError(codeOf(err))
      setBusy(false)
    }
  }

  return (
    <Panel className="rise mx-auto mt-8 w-full max-w-sm">
      <h1 className="font-display text-2xl font-semibold uppercase tracking-[0.05em]">{role === 'staff' ? t.staffPinTitle : t.adminLogin}</h1>
      {role === 'staff' ? <p className="mt-1 text-sm text-mute">{t.staffPinHint}</p> : null}
      <form onSubmit={submit} className="mt-5 space-y-4">
        <Field
          label={role === 'staff' ? t.pinLabel : t.passwordLabel}
          type="password"
          inputMode={role === 'staff' ? 'numeric' : undefined}
          autoComplete={role === 'staff' ? 'off' : 'current-password'}
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          dir="ltr"
          autoFocus
          required
        />
        {error ? <Notice tone="error">{t.errors[error] ?? t.errors.server_error}</Notice> : null}
        <Button type="submit" busy={busy} className="w-full" disabled={!secret}>
          {role === 'staff' ? t.unlock : t.signIn}
        </Button>
      </form>
    </Panel>
  )
}

/** /staff (find by mobile) and /s/:token (opened by scanning a customer's card QR). */
export function StaffPage() {
  const { t } = useLang()
  useDocumentMeta(`${t.staffTitle} – SABROSO Lounge`)
  const { token } = useParams()
  const navigate = useNavigate()
  const [session, setSession] = useState<Session | null>(() => savedSession.get('staff') ?? savedSession.get('admin'))

  const lock = useCallback(() => {
    if (session) void loyaltyApi.logout(session).catch(() => {})
    savedSession.clear(session?.role ?? 'staff')
    setSession(null)
  }, [session])

  const expired = useCallback(() => {
    savedSession.clear(session?.role ?? 'staff')
    setSession(null)
  }, [session])

  return (
    <LoyaltyShell
      title={t.staffTitle}
      backTo={token ? sitePaths.staff : sitePaths.home}
      actions={
        session ? (
          <button type="button" onClick={lock} className="h-11 rounded-full border border-line px-4 text-sm font-bold text-mute hover:text-bone">
            {t.lock}
          </button>
        ) : null
      }
    >
      {!session ? (
        <SecretLogin role="staff" onSession={setSession} />
      ) : token ? (
        <CustomerActions session={session} token={token} onExpired={expired} onNext={() => navigate(sitePaths.staff)} />
      ) : (
        <FindCustomer session={session} onExpired={expired} />
      )}
    </LoyaltyShell>
  )
}

function FindCustomer({ session, onExpired }: { session: Session; onExpired: () => void }) {
  const { t } = useLang()
  const [mobile, setMobile] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [found, setFound] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    setFound(null)
    try {
      const { card } = await loyaltyApi.lookup(session, mobile)
      setFound(card.token)
    } catch (err) {
      const code = codeOf(err)
      if (code === 'login_required') return onExpired()
      setError(code)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mt-6 space-y-4">
      <Notice tone="info">{t.staffHow}</Notice>
      <form onSubmit={submit} className="flex items-end gap-2">
        <div className="flex-1">
          <Field label={t.findByMobile} type="tel" inputMode="tel" dir="ltr" value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="01X XXXX XXXX" />
        </div>
        <Button type="submit" busy={busy} disabled={!mobile}>
          {t.find}
        </Button>
      </form>
      {error ? <Notice tone="error">{t.errors[error] ?? t.errors.server_error}</Notice> : null}
      {found ? <CustomerActions session={session} token={found} onExpired={onExpired} showRestore key={found} /> : null}
    </div>
  )
}

function CustomerActions({
  session,
  token,
  onExpired,
  onNext,
  showRestore = false,
}: {
  session: Session
  token: string
  onExpired: () => void
  onNext?: () => void
  showRestore?: boolean
}) {
  const { lang, t } = useLang()
  const [card, setCard] = useState<StaffCard | null>(null)
  const [bill, setBill] = useState('')
  const [busy, setBusy] = useState<'stamp' | 'redeem' | 'undo' | null>(null)
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null)
  const [restoreOpen, setRestoreOpen] = useState(false)
  // Clock for the 15-minute undo window, refreshed every 20 s.
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 20_000)
    return () => window.clearInterval(id)
  }, [])

  const fail = useCallback(
    (err: unknown) => {
      const code = codeOf(err)
      if (code === 'login_required') return onExpired()
      setMessage({ tone: 'error', text: t.errors[code] ?? t.errors.server_error })
    },
    [onExpired, t],
  )

  useEffect(() => {
    loyaltyApi.staffCard(session, token).then((r) => setCard(r.card), fail)
  }, [session, token, fail])

  async function run(kind: 'stamp' | 'redeem' | 'undo') {
    if (!card) return
    if (kind === 'redeem' && !window.confirm(t.redeemConfirm)) return
    if (kind === 'undo' && !window.confirm(t.undoConfirm)) return
    setBusy(kind)
    setMessage(null)
    try {
      const r =
        kind === 'stamp'
          ? await loyaltyApi.stamp(session, token, Number(bill))
          : kind === 'redeem'
            ? await loyaltyApi.redeem(session, token)
            : await loyaltyApi.undo(session, token)
      setCard(r.card)
      setNow(Date.now())
      setBill('')
      setMessage({ tone: 'ok', text: kind === 'stamp' ? t.stampOk(r.card.stamps) : kind === 'redeem' ? t.redeemOk : t.undoOk })
    } catch (err) {
      fail(err)
    } finally {
      setBusy(null)
    }
  }

  if (!card) {
    return message ? (
      <div className="mt-6">
        <Notice tone="error">{message.text}</Notice>
      </div>
    ) : (
      <div className="mt-16 grid place-items-center">
        <span className="size-8 animate-spin rounded-full border-2 border-brand border-t-transparent" aria-label={t.loading} />
      </div>
    )
  }

  const billNumber = Number(bill)
  const lastLive = card.events.find((e) => !e.undone)
  const canUndo = !!lastLive && now - new Date(lastLive.at).getTime() < UNDO_MINUTES * 60_000

  return (
    <div className="mt-4 space-y-4">
      <Panel className={card.rewardReady ? 'border-white/40 bg-gradient-to-br from-brand/50 via-surface to-surface' : ''}>
        <div className="flex items-baseline justify-between gap-3">
          <h1 className="truncate font-display text-2xl font-semibold">{card.name}</h1>
          <span className="shrink-0 text-sm text-mute" dir="ltr">
            {card.mobile}
          </span>
        </div>
        <p className="mt-1 text-sm text-bone/80">{t.stampsOf(card.stamps)}</p>
        <div className="mt-4">
          <StampGrid stamps={card.stamps} goal={card.goal} size="sm" />
        </div>
      </Panel>

      {message ? <Notice tone={message.tone}>{message.text}</Notice> : null}

      {card.rewardReady ? (
        <Panel className="space-y-3">
          <Notice tone="info">{t.rewardWaiting}</Notice>
          <Button variant="light" className="w-full" busy={busy === 'redeem'} onClick={() => void run('redeem')}>
            {t.redeem}
          </Button>
        </Panel>
      ) : (
        <Panel>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void run('stamp')
            }}
            className="space-y-3"
          >
            <Field
              label={t.billLabel}
              hint={t.billHint}
              type="number"
              inputMode="numeric"
              min={loyaltyRules.minBill}
              step={1}
              dir="ltr"
              value={bill}
              onChange={(e) => setBill(e.target.value)}
            />
            <Button type="submit" className="w-full" busy={busy === 'stamp'} disabled={!(billNumber >= loyaltyRules.minBill)}>
              {t.addStamp}
            </Button>
          </form>
        </Panel>
      )}

      <div className="flex flex-wrap gap-2">
        {canUndo ? (
          <Button variant="ghost" className="h-11 flex-1 text-sm" busy={busy === 'undo'} onClick={() => void run('undo')}>
            {t.undo}
          </Button>
        ) : null}
        {onNext ? (
          <Button variant="ghost" className="h-11 flex-1 text-sm" onClick={onNext}>
            {t.scanAnother}
          </Button>
        ) : null}
      </div>

      {card.events.length ? (
        <section>
          <h2 className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-mute">{t.recent}</h2>
          <ul className="divide-y divide-line rounded-2xl border border-line bg-surface/70 text-sm">
            {card.events.map((e) => (
              <li key={e.id} className={`flex items-center justify-between gap-3 px-4 py-2.5 ${e.undone ? 'text-mute-2 line-through' : ''}`}>
                <span>{e.kind === 'stamp' ? t.evStamp(e.bill) : t.evRedeem}</span>
                <span className="shrink-0 text-xs text-mute">{e.undone ? t.undone : fmtTime(lang, e.at)}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {showRestore ? (
        <Panel className="text-center">
          <p className="font-bold">{t.restoreTitle}</p>
          <p className="mt-1 text-sm text-mute">{t.restoreHint}</p>
          {restoreOpen ? (
            <QrCode value={customerCardUrl(card.token)} label={t.restoreTitle} className="mx-auto mt-4 w-full max-w-[15rem] p-1" />
          ) : null}
          <Button variant="ghost" className="mt-4 h-11 text-sm" onClick={() => setRestoreOpen((v) => !v)}>
            {restoreOpen ? t.hideRestore : t.showRestore}
          </Button>
        </Panel>
      ) : null}

      <p className="text-center text-xs text-mute-2">
        {fmtNum(lang, card.rewardsRedeemed)} × {t.freeDrink} ·{' '}
        <Link to={sitePaths.staff} className="underline underline-offset-4">
          {t.findByMobile}
        </Link>
      </p>
    </div>
  )
}
