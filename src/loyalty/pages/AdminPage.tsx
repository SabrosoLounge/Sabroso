import { useCallback, useEffect, useMemo, useState } from 'react'
import { loyaltyRules } from '../../config/loyalty.ts'
import { useDocumentMeta } from '../../lib/useDocumentMeta.ts'
import { ApiError, loyaltyApi, savedSession, type AdminCustomer, type Session } from '../api.ts'
import { fmtDate, fmtNum, useLang, type T } from '../i18n.ts'
import { Button, LoyaltyShell, Notice, Panel } from '../ui.tsx'
import { SecretLogin } from './StaffPage.tsx'

type Filter = 'all' | 'inactive' | 'ready' | 'never'
const DEFAULT_INACTIVE_DAYS = 21
const GOAL = loyaltyRules.stampsForReward

/** "01012345678" → "+20 101 234 5678" (kept as text by Excel and accepted by Google Contacts / WhatsApp). */
const intl = (m: string) => `+20 ${m.slice(1, 4)} ${m.slice(4, 7)} ${m.slice(7)}`
/** "01012345678" → "010 1234 5678" (spaces stop Excel from dropping the leading 0). */
const local = (m: string) => `${m.slice(0, 3)} ${m.slice(3, 7)} ${m.slice(7)}`
const waLink = (m: string) => `https://wa.me/20${m.slice(1)}`
const day = (iso: string | null) => (iso ? iso.slice(0, 10) : '')
const today = () => new Date().toISOString().slice(0, 10)

/**
 * CSV text. For the Excel file, cells starting with = + - @ get a leading apostrophe so Excel
 * never runs them as formulas. The Google Contacts file keeps "+20 …" numbers as they are.
 */
function csv(rows: (string | number)[][], { forExcel }: { forExcel: boolean }) {
  const cell = (v: string | number) => {
    let s = String(v)
    if (forExcel && /^[=+\-@]/.test(s)) s = `'${s}`
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  // BOM so Excel shows Arabic names correctly.
  return '﻿' + rows.map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n'
}

function download(name: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** /admin – password protected customer list + exports for WhatsApp Business broadcasts. */
export function AdminPage() {
  const { t } = useLang()
  useDocumentMeta(`${t.adminTitle} – SABROSO Lounge`)
  const [session, setSession] = useState<Session | null>(() => savedSession.get('admin'))

  const signOut = useCallback(() => {
    if (session) void loyaltyApi.logout(session).catch(() => {})
    savedSession.clear('admin')
    setSession(null)
  }, [session])

  return (
    <LoyaltyShell
      title={t.adminTitle}
      wide
      actions={
        session ? (
          <button type="button" onClick={signOut} className="h-11 rounded-full border border-line px-4 text-sm font-bold text-mute hover:text-bone">
            {t.signOut}
          </button>
        ) : null
      }
    >
      {session ? <Dashboard session={session} onExpired={() => (savedSession.clear('admin'), setSession(null))} /> : <SecretLogin role="admin" onSession={setSession} />}
    </LoyaltyShell>
  )
}

function Dashboard({ session, onExpired }: { session: Session; onExpired: () => void }) {
  const { lang, t } = useLang()
  const [customers, setCustomers] = useState<AdminCustomer[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<Filter>('all')
  const [days, setDays] = useState(DEFAULT_INACTIVE_DAYS)
  const [query, setQuery] = useState('')

  const load = useCallback(() => {
    loyaltyApi.customers(session).then(
      (r) => {
        setCustomers(r.customers)
        setError(null)
      },
      (e) => {
        const code = e instanceof ApiError ? e.code : 'server_error'
        if (code === 'login_required' || code === 'forbidden') onExpired()
        else setError(code)
      },
    )
  }, [session, onExpired])

  useEffect(load, [load])

  const shown = useMemo(() => {
    if (!customers) return []
    const q = query.trim().toLowerCase().replace(/\s+/g, '')
    return customers.filter((c) => {
      if (filter === 'inactive' && !(c.daysSince !== null && c.daysSince >= days)) return false
      if (filter === 'ready' && c.stamps < GOAL) return false
      if (filter === 'never' && c.visits > 0) return false
      if (q && !c.name.toLowerCase().replace(/\s+/g, '').includes(q) && !c.mobile.includes(q.replace(/^\+?20/, '0'))) return false
      return true
    })
  }, [customers, filter, days, query])

  async function remove(c: AdminCustomer) {
    if (!window.confirm(t.deleteConfirm(c.name))) return
    try {
      await loyaltyApi.deleteCustomer(session, c.id)
      load()
    } catch (e) {
      setError(e instanceof ApiError ? e.code : 'server_error')
    }
  }

  const suffix = filter === 'inactive' ? `-not-visited-${days}-days` : filter === 'all' ? '' : `-${filter}`

  function exportCsv() {
    download(
      `sabroso-loyalty${suffix}-${today()}.csv`,
      csv([
        ['Name', 'Mobile', 'WhatsApp link', 'Stamps', 'Visits', 'Free drinks', 'Last visit', 'Days since last visit', 'Joined'],
        ...shown.map((c) => [c.name, local(c.mobile), waLink(c.mobile), c.stamps, c.visits, c.rewardsRedeemed, day(c.lastVisit), c.daysSince ?? '', day(c.joined)]),
      ], { forExcel: true }),
    )
  }

  function exportContacts() {
    download(
      `sabroso-google-contacts${suffix}-${today()}.csv`,
      csv([
        ['Name', 'Phone 1 - Type', 'Phone 1 - Value', 'Labels'],
        ...shown.map((c) => [`${c.name} (SABROSO)`, 'Mobile', intl(c.mobile), 'SABROSO Loyalty']),
      ], { forExcel: false }),
    )
  }

  if (error && !customers) return <div className="mt-6"><Notice tone="error">{t.errors[error] ?? t.errors.server_error}</Notice></div>
  if (!customers) return <p className="mt-16 text-center text-mute">{t.loading}</p>

  const active30 = customers.filter((c) => c.daysSince !== null && c.daysSince < 30).length
  const redeemed = customers.reduce((n, c) => n + c.rewardsRedeemed, 0)
  const filters: [Filter, string][] = [
    ['all', t.filterAll],
    ['inactive', `${t.filterInactive} ${fmtNum(lang, days)}+`],
    ['ready', t.filterReady],
    ['never', t.filterNever],
  ]

  return (
    <div className="mt-4 space-y-4">
      <div className="grid grid-cols-3 gap-2">
        {[
          [t.statTotal, customers.length],
          [t.statActive, active30],
          [t.statRedeemed, redeemed],
        ].map(([k, v]) => (
          <Panel key={String(k)} className="p-4">
            <p className="text-xs text-mute">{k}</p>
            <p className="mt-1 font-display text-3xl font-semibold">{fmtNum(lang, Number(v))}</p>
          </Panel>
        ))}
      </div>

      <Panel className="space-y-3 p-4">
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t.customers}>
          {filters.map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={filter === key}
              onClick={() => setFilter(key)}
              className={`h-10 rounded-full px-4 text-sm font-bold transition-colors ${filter === key ? 'bg-brand text-white' : 'border border-line bg-ink-2 text-bone/85 hover:border-line-strong'}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {filter === 'inactive' ? (
            <label className="flex items-center gap-2 text-sm text-bone/85">
              {t.filterInactive}
              <input
                type="number"
                min={1}
                max={365}
                value={days}
                onChange={(e) => setDays(Math.max(1, Number(e.target.value) || DEFAULT_INACTIVE_DAYS))}
                className="h-10 w-20 rounded-xl border border-line-strong bg-ink-2 px-3 text-center"
                dir="ltr"
              />
              {t.filterDays}
            </label>
          ) : null}
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.search}
            className="h-10 min-w-0 flex-1 rounded-xl border border-line-strong bg-ink-2 px-3 text-sm placeholder:text-mute-2 focus:border-brand focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button className="h-11 text-sm" onClick={exportCsv} disabled={!shown.length}>
            {t.exportCsv}
          </Button>
          <Button variant="ghost" className="h-11 text-sm" onClick={exportContacts} disabled={!shown.length}>
            {t.exportContacts}
          </Button>
          <span className="ms-auto text-sm text-mute">{t.showing(shown.length, customers.length)}</span>
        </div>
        <p className="text-xs leading-relaxed text-mute">{t.exportNote}</p>
      </Panel>

      {error ? <Notice tone="error">{t.errors[error] ?? t.errors.server_error}</Notice> : null}

      {shown.length === 0 ? (
        <p className="py-10 text-center text-mute">{t.empty}</p>
      ) : (
        <>
          {/* Phones: cards */}
          <ul className="space-y-2 md:hidden">
            {shown.map((c) => (
              <li key={c.id} className="rounded-2xl border border-line bg-surface/80 p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="truncate font-bold">{c.name}</p>
                  <a href={`tel:${c.mobile}`} className="shrink-0 text-sm text-mute" dir="ltr">
                    {local(c.mobile)}
                  </a>
                </div>
                <p className="mt-1 text-sm text-bone/80">
                  {t.colStamps}: {fmtNum(lang, c.stamps)}/{fmtNum(lang, GOAL)} · {t.colVisits}: {fmtNum(lang, c.visits)} · {t.colRewards}: {fmtNum(lang, c.rewardsRedeemed)}
                </p>
                <p className="mt-1 text-xs text-mute">
                  {t.colLastVisit}: <LastVisit c={c} t={t} lang={lang} />
                </p>
                <RowActions c={c} t={t} onDelete={() => void remove(c)} />
              </li>
            ))}
          </ul>

          {/* Tablets / computers: table */}
          <div className="hidden overflow-x-auto rounded-2xl border border-line md:block">
            <table className="w-full text-sm">
              <thead className="bg-surface-2/80 text-start text-xs uppercase tracking-[0.12em] text-mute">
                <tr>
                  {[t.colName, t.colMobile, t.colStamps, t.colVisits, t.colRewards, t.colLastVisit, t.colJoined, ''].map((h, i) => (
                    <th key={i} className="px-4 py-3 text-start font-bold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line bg-surface/60">
                {shown.map((c) => (
                  <tr key={c.id} className="hover:bg-surface-2/60">
                    <td className="px-4 py-3 font-semibold">{c.name}</td>
                    <td className="px-4 py-3 whitespace-nowrap" dir="ltr">
                      {local(c.mobile)}
                    </td>
                    <td className="px-4 py-3">
                      {fmtNum(lang, c.stamps)}/{fmtNum(lang, GOAL)}
                    </td>
                    <td className="px-4 py-3">{fmtNum(lang, c.visits)}</td>
                    <td className="px-4 py-3">{fmtNum(lang, c.rewardsRedeemed)}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <LastVisit c={c} t={t} lang={lang} />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-mute">{fmtDate(lang, c.joined)}</td>
                    <td className="px-4 py-3">
                      <RowActions c={c} t={t} onDelete={() => void remove(c)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}

function LastVisit({ c, t, lang }: { c: AdminCustomer; t: T; lang: 'ar' | 'en' }) {
  if (!c.lastVisit || c.daysSince === null) return <span className="text-mute">{t.noVisitYet}</span>
  return (
    <span className={c.daysSince >= DEFAULT_INACTIVE_DAYS ? 'font-bold text-brand-hot' : ''}>
      {fmtDate(lang, c.lastVisit)} · {t.daysAgo(c.daysSince)}
    </span>
  )
}

function RowActions({ c, t, onDelete }: { c: AdminCustomer; t: T; onDelete: () => void }) {
  return (
    <div className="mt-2 flex gap-2 md:mt-0 md:justify-end">
      <a
        href={waLink(c.mobile)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-9 items-center rounded-full border border-line px-3 text-xs font-bold hover:border-[#25D366] hover:text-[#25D366]"
      >
        {t.message}
      </a>
      <button type="button" onClick={onDelete} className="inline-flex h-9 items-center rounded-full border border-line px-3 text-xs font-bold text-mute hover:border-brand hover:text-brand-hot">
        {t.delete}
      </button>
    </div>
  )
}
