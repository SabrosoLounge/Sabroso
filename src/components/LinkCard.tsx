import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface Props {
  title: string
  subtitle?: string
  icon: ReactNode
  /** Internal route (react-router) or absolute external URL. */
  to: string
  external?: boolean
  /** Brand colour shown on the icon tile when hovered. */
  accent?: string
  delay?: number
}

const Chevron = () => (
  <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-mute-2 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-bone" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m9 6 6 6-6 6" />
  </svg>
)

const ExternalMark = () => (
  <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-mute-2 transition-colors group-hover:text-bone" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 5h5v5M19 5l-8 8M18 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4" />
  </svg>
)

export function LinkCard({ title, subtitle, icon, to, external, accent, delay = 0 }: Props) {
  const body = (
    <>
      <span
        className="grid size-12 shrink-0 place-items-center rounded-xl border border-line bg-ink-2 text-bone transition-colors duration-300 group-hover:border-transparent group-hover:bg-(--accent) group-hover:text-white"
        style={{ '--accent': accent ?? 'var(--color-brand)' } as CSSProperties}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-[1.05rem] font-medium uppercase tracking-[0.08em] text-bone">{title}</span>
        {subtitle ? <span className="mt-0.5 block truncate text-sm text-mute">{subtitle}</span> : null}
      </span>
      {external ? <ExternalMark /> : <Chevron />}
    </>
  )

  const className =
    'group press rise flex items-center gap-4 rounded-2xl border border-line bg-surface/80 p-3 pr-4 backdrop-blur-sm hover:border-line-strong hover:bg-surface-2/90'
  const style = { animationDelay: `${delay}ms` }

  if (external) {
    return (
      <a href={to} target="_blank" rel="noopener noreferrer" className={className} style={style}>
        {body}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    )
  }
  return (
    <Link to={to} className={className} style={style}>
      {body}
    </Link>
  )
}
