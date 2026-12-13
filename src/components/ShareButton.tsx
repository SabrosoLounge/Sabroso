import { useState } from 'react'

/** Native share sheet on phones; copies the link elsewhere. */
export function ShareButton({ title, className }: { title: string; className?: string }) {
  const [copied, setCopied] = useState(false)

  async function share() {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title, url })
        return
      }
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* user cancelled the share sheet */
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      className={`press relative grid size-11 place-items-center rounded-full border border-line bg-surface/70 text-bone backdrop-blur hover:border-line-strong ${className ?? ''}`}
      aria-label="Share this page"
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
      </svg>
      <span role="status" className={`pointer-events-none absolute top-full right-0 mt-2 whitespace-nowrap rounded-full bg-bone px-3 py-1 text-xs font-semibold text-ink transition-opacity ${copied ? 'opacity-100' : 'opacity-0'}`}>
        {copied ? 'Link copied' : ''}
      </span>
    </button>
  )
}
