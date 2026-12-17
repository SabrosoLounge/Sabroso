import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { sitePaths } from '../../config/links.ts'
import { useDocumentMeta } from '../../lib/useDocumentMeta.ts'
import { ApiError, loyaltyApi, savedCard } from '../api.ts'
import { useLang } from '../i18n.ts'
import { Button, CupIcon, Field, GiftIcon, LoyaltyShell, Notice, Panel, StampGrid } from '../ui.tsx'

/** /loyalty – the table QR lands here. Register once with name + mobile. */
export function JoinPage() {
  const { t } = useLang()
  useDocumentMeta(`${t.programName} – SABROSO Lounge`, t.joinLead)
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const existing = savedCard.get()
  if (existing) return <Navigate to={`${sitePaths.card}/${existing}`} replace />

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const { token } = await loyaltyApi.register(name, mobile)
      savedCard.set(token)
      navigate(`${sitePaths.card}/${token}`, { replace: true, state: { welcome: true } })
    } catch (err) {
      setError(err instanceof ApiError ? err.code : 'server_error')
      setBusy(false)
    }
  }

  return (
    <LoyaltyShell title={t.programShort}>
      <div className="rise mt-6 text-center">
        <h1 className="font-display text-[2.2rem] leading-tight font-semibold uppercase tracking-[0.04em]">{t.joinTitle}</h1>
        <p className="mx-auto mt-2 max-w-[22rem] text-bone/80">{t.joinLead}</p>
      </div>

      <Panel className="rise mt-6 bg-gradient-to-br from-brand/25 via-surface/90 to-surface/90">
        <StampGrid stamps={2} goal={5} />
        <ul className="mt-5 space-y-3 text-sm">
          <li className="flex gap-3">
            <CupIcon className="mt-0.5 size-5 shrink-0 text-brand-hot" />
            <span>{t.ruleBill}</span>
          </li>
          <li className="flex gap-3">
            <GiftIcon className="mt-0.5 size-5 shrink-0 text-brand-hot" />
            <span>{t.ruleGoal}</span>
          </li>
          <li className="flex gap-3">
            <svg viewBox="0 0 24 24" className="mt-0.5 size-5 shrink-0 text-brand-hot" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
              <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16" />
            </svg>
            <span>{t.ruleScan}</span>
          </li>
        </ul>
      </Panel>

      <form onSubmit={submit} className="rise mt-6 space-y-4" noValidate>
        <Field
          label={t.nameLabel}
          placeholder={t.namePlaceholder}
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          maxLength={60}
          required
        />
        <Field
          label={t.mobileLabel}
          placeholder={t.mobilePlaceholder}
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          dir="ltr"
          className="text-start rtl:text-right"
          maxLength={20}
          required
        />
        {error ? <Notice tone="error">{t.errors[error] ?? t.errors.server_error}</Notice> : null}
        <Button type="submit" busy={busy} className="w-full">
          {busy ? t.joining : t.joinButton}
        </Button>
        <p className="text-xs leading-relaxed text-mute">{t.consent}</p>
      </form>

      <p className="mt-8 text-center text-sm text-mute">
        <Link to={sitePaths.menu} className="underline decoration-line-strong underline-offset-4 hover:text-bone">
          SABROSO Menu
        </Link>
      </p>
    </LoyaltyShell>
  )
}
