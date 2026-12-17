import { useEffect, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { brand } from '../config/brand.ts'
import { sitePaths } from '../config/links.ts'
import { fmtNum, setLang, useLang, type Lang } from './i18n.ts'

/** Page frame shared by the loyalty pages: logo, back link, language switch. */
export function LoyaltyShell({
  title,
  children,
  wide = false,
  backTo = sitePaths.home,
  actions,
}: {
  title: string
  children: ReactNode
  wide?: boolean
  backTo?: string | null
  actions?: ReactNode
}) {
  const { lang, t } = useLang()
  return (
    <div
      className={`relative mx-auto flex min-h-dvh w-full flex-col px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] ${wide ? 'max-w-6xl' : 'max-w-[30rem]'}`}
    >
      <header className="flex items-center gap-3 py-2">
        {backTo ? (
          <Link
            to={backTo}
            aria-label={t.back}
            className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-surface/70 text-bone backdrop-blur hover:border-line-strong"
          >
            <svg viewBox="0 0 24 24" className="size-5 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </Link>
        ) : null}
        <img src={brand.logo.badge} alt="" width={44} height={44} className="size-11 shrink-0 rounded-full border border-brand/50" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-[1.05rem] leading-tight font-semibold uppercase tracking-[0.08em]">{title}</p>
          <p className="truncate text-xs text-mute">{brand.name}</p>
        </div>
        {actions}
        <LangToggle lang={lang} label={t.langSwitch} />
      </header>
      {children}
    </div>
  )
}

function LangToggle({ lang, label }: { lang: Lang; label: string }) {
  return (
    <button
      type="button"
      onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
      lang={lang === 'ar' ? 'en' : 'ar'}
      className="h-11 shrink-0 rounded-full border border-line bg-surface/70 px-4 text-sm font-bold text-bone backdrop-blur hover:border-line-strong"
    >
      {label}
    </button>
  )
}

/** Five stamp circles + the free-drink circle. */
export function StampGrid({ stamps, goal, size = 'lg' }: { stamps: number; goal: number; size?: 'lg' | 'sm' }) {
  const { lang, t } = useLang()
  const ready = stamps >= goal
  const dim = size === 'lg' ? 'size-[clamp(2.5rem,12.5vw,3.75rem)]' : 'size-[clamp(2.1rem,10vw,2.75rem)]'
  return (
    <ol className={`grid grid-cols-6 ${size === 'lg' ? 'gap-2' : 'gap-1.5'}`} aria-label={t.stampsOf(stamps)}>
      {Array.from({ length: goal }, (_, i) => {
        const on = i < stamps
        return (
          <li key={i} className="grid place-items-center">
            <span
              className={`grid ${dim} place-items-center rounded-full border-2 transition-all duration-500 ${
                on ? 'border-brand bg-brand text-white shadow-[0_8px_22px_-8px_rgb(200_20_30/0.9)]' : 'border-dashed border-line-strong text-mute-2'
              }`}
            >
              {on ? <CupIcon className={size === 'lg' ? 'size-7' : 'size-5'} /> : <span className="text-sm font-bold">{fmtNum(lang, i + 1)}</span>}
            </span>
          </li>
        )
      })}
      <li className="grid place-items-center">
        <span
          className={`grid ${dim} place-items-center rounded-full border-2 text-center transition-all duration-500 ${
            ready ? 'animate-pulse border-white bg-white text-brand-deep' : 'border-brand/60 bg-brand/10 text-brand-hot'
          }`}
          title={t.freeDrink}
        >
          <GiftIcon className={size === 'lg' ? 'size-7' : 'size-5'} />
        </span>
      </li>
    </ol>
  )
}

export const CupIcon = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" />
    <path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16" />
    <path d="M8 3c-.6 1 .6 2 0 3M12 3c-.6 1 .6 2 0 3" />
  </svg>
)

export const GiftIcon = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3.5" y="9" width="17" height="11" rx="1.5" />
    <path d="M2.5 9h19M12 9v11M12 9S10.5 4 8 4.5 6.5 9 12 9zM12 9s1.5-5 4-4.5S17.5 9 12 9z" />
  </svg>
)

/** QR code drawn as SVG (the qrcode library is loaded only on pages that show one). */
export function QrCode({ value, label, className = '' }: { value: string; label: string; className?: string }) {
  const [svg, setSvg] = useState('')
  useEffect(() => {
    let alive = true
    import('qrcode')
      .then((QR) => QR.toString(value, { type: 'svg', errorCorrectionLevel: 'M', margin: 4, color: { dark: '#000000', light: '#ffffff' } }))
      .then((s) => alive && setSvg(s))
      .catch(() => alive && setSvg(''))
    return () => {
      alive = false
    }
  }, [value])
  return (
    <div
      role="img"
      aria-label={label}
      className={`aspect-square overflow-hidden rounded-2xl bg-white [&_svg]:block [&_svg]:size-full ${className}`}
      // Trusted: SVG markup generated locally by the qrcode library from our own URL.
      dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
    />
  )
}

export function Field({ label, hint, ...input }: { label: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-bone/90">{label}</span>
      <input
        {...input}
        className={`h-13 w-full rounded-2xl border border-line-strong bg-ink-2 px-4 text-base text-bone placeholder:text-mute-2 focus:border-brand focus:outline-none ${input.className ?? ''}`}
      />
      {hint ? <span className="mt-1 block text-xs text-mute">{hint}</span> : null}
    </label>
  )
}

export function Button({ variant = 'primary', busy, children, ...rest }: { variant?: 'primary' | 'ghost' | 'light'; busy?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const styles = {
    primary: 'bg-brand text-white shadow-[0_18px_40px_-18px_rgb(200_20_30/0.9)] hover:bg-brand-hot',
    light: 'bg-white text-brand-deep hover:bg-bone',
    ghost: 'border border-line-strong bg-surface/70 text-bone hover:border-bone/40',
  }[variant]
  return (
    <button
      {...rest}
      disabled={rest.disabled || busy}
      className={`press inline-flex h-13 items-center justify-center gap-2 rounded-2xl px-5 text-base font-bold disabled:cursor-not-allowed disabled:opacity-55 ${styles} ${rest.className ?? ''}`}
    >
      {busy ? <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" /> : null}
      {children}
    </button>
  )
}

export function Notice({ tone, children }: { tone: 'error' | 'ok' | 'info'; children: ReactNode }) {
  const styles = {
    error: 'border-brand/60 bg-brand/15 text-bone',
    ok: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-100',
    info: 'border-line-strong bg-surface/80 text-bone/90',
  }[tone]
  return (
    <p role={tone === 'error' ? 'alert' : 'status'} className={`rounded-2xl border px-4 py-3 text-sm leading-relaxed ${styles}`}>
      {children}
    </p>
  )
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-3xl border border-line bg-surface/80 p-5 backdrop-blur-sm ${className}`}>{children}</section>
}
