import type { ReactNode } from 'react'
import type { IllustrationKey } from '../data/menu.types.ts'

/**
 * Line-art illustrations in the spirit of the SABROSO bull mark (single-weight red strokes).
 * These are illustrative graphics, not product photos. Real photos are used whenever an
 * item or category has one.
 */

const can = (label: ReactNode) => (
  <>
    <path d="M21 12h22l2 4v36l-2 4H21l-2-4V16z" />
    <path d="M23 8h18l2 4H21z" />
    <path d="M19 22h26M19 46h26" opacity=".55" />
    <g className="accent">{label}</g>
  </>
)

const art: Record<IllustrationKey, ReactNode> = {
  hot: (
    <>
      <g className="accent">
        <path d="M25 7c-2.5 3 2.5 5 0 8.5M32 5c-2.5 3 2.5 5 0 8.5M39 7c-2.5 3 2.5 5 0 8.5" />
      </g>
      <path d="M14 22h34v11a15 15 0 0 1-15 15h-4a15 15 0 0 1-15-15z" />
      <path d="M48 26h3a6.5 6.5 0 0 1 0 13h-4.5" />
      <path d="M9 54h44" />
      <path d="M20 54c2 2 4 3 11 3s9-1 11-3" opacity=".55" />
    </>
  ),
  tea: (
    <>
      <path d="M32 12v4M24 20h16" />
      <path d="M19 24h26a3 3 0 0 1 3 3v5a16 16 0 0 1-16 16 16 16 0 0 1-16-16v-5a3 3 0 0 1 3-3z" />
      <path d="M16 30 7 24v7l9 11" />
      <path d="M48 28h3.5a6.5 6.5 0 0 1 0 13H46" />
      <path d="M20 55h24" />
      <g className="accent">
        <path d="M26 36c2 2 4 3 6 3s4-1 6-3" />
      </g>
    </>
  ),
  iced: (
    <>
      <path d="M18 16h28l-4 41H22z" />
      <path d="M20 27h24" opacity=".55" />
      <g className="accent">
        <path d="M35 16l6-11h7" />
        <rect x="24" y="31" width="7.5" height="7.5" rx="1.5" />
        <rect x="32.5" y="40" width="7.5" height="7.5" rx="1.5" />
      </g>
    </>
  ),
  milkBlend: (
    <>
      <path d="M20 27h24l-3 30H23z" />
      <path d="M17.5 27c0-6 5-8.5 8-8.5 1.5-6 11.5-6 13 0 3 0 8 2.5 8 8.5z" />
      <path d="M22 41h20" opacity=".55" />
      <g className="accent">
        <path d="M34 19l4-13" />
        <circle cx="31" cy="14" r="3" />
      </g>
    </>
  ),
  frappe: (
    <>
      <path d="M19 32h26l-3 25H22z" />
      <path d="M16 32h32" />
      <path d="M18 32a14 13 0 0 1 28 0" />
      <path d="M21 44h22" opacity=".55" />
      <g className="accent">
        <path d="M32 19V4" />
        <path d="M24 26c2-3 4-4 8-4s6 1 8 4" />
      </g>
    </>
  ),
  softDrink: (
    <>
      <path d="M28 5h8v8l4 7v32a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4V20l4-7z" />
      <g className="accent">
        <path d="M24 30h16M24 42h16" />
      </g>
      <path d="M45 18l4-4M47 26h5M45 34l4 4" opacity=".55" />
    </>
  ),
  bakery: (
    <>
      <path d="M7 42c4-15 14-23 25-23s21 8 25 23c-4 2.5-8 .5-10-2-4 4-10 6.5-15 6.5S21 44 17 40c-2 2.5-6 4.5-10 2z" />
      <g className="accent">
        <path d="M21 23l5 18M32 19v25M43 23l-5 18" />
      </g>
      <path d="M14 52h36" opacity=".55" />
    </>
  ),
  salad: (
    <>
      <path d="M7 32h50c0 13-11 21-25 21S7 45 7 32z" />
      <path d="M24 56h16" />
      <g className="accent">
        <path d="M16 32c0-8 6-13 13-13M29 32c1-9 9-14 17-11M22 25c2-7 7-10 12-10" />
        <circle cx="40" cy="27" r="2.5" />
      </g>
    </>
  ),
  sandwich: (
    <>
      <path d="M8 29c0-9 10-13 24-13s24 4 24 13z" />
      <g className="accent">
        <path d="M7 34c4 3 8-3 12.5 0s8 3 12.5 0 8-3 12.5 0 7.5 3 12 0" />
      </g>
      <path d="M8 40h48v3a7 7 0 0 1-7 7H15a7 7 0 0 1-7-7z" />
      <path d="M22 22h2M31 20h2M40 22h2" opacity=".55" />
    </>
  ),
  pizza: (
    <>
      <path d="M32 57 9 13c15-7 31-7 46 0z" />
      <path d="M12 19c13-5.5 27-5.5 40 0" opacity=".55" />
      <g className="accent">
        <circle cx="27" cy="26" r="3.5" />
        <circle cx="38" cy="30" r="3.5" />
        <circle cx="31" cy="40" r="3" />
      </g>
    </>
  ),
  dessert: (
    <>
      <path d="M9 30l29-12 17 9-29 12z" />
      <path d="M9 30v17l17 9V39M26 56l29-12V27" />
      <path d="M9 38.5l17 9 29-12" opacity=".55" />
      <g className="accent">
        <circle cx="35" cy="15" r="3.5" />
        <path d="M35 11.5c1-3 3-4 5-4" />
      </g>
    </>
  ),
  muffin: (
    <>
      <path d="M13 31c0-11 8.5-17 19-17s19 6 19 17z" />
      <path d="M15 31h34l-4 25H19z" />
      <path d="M25 31l1.5 25M32 31v25M39 31l-1.5 25" opacity=".55" />
      <g className="accent">
        <circle cx="25" cy="23" r="1.6" />
        <circle cx="34" cy="20" r="1.6" />
        <circle cx="40" cy="26" r="1.6" />
      </g>
    </>
  ),
  cheesecake: (
    <>
      <path d="M8 36l28-17 20 11-28 17z" />
      <path d="M8 36v10l20 11V47M28 57l28-17V30" />
      <g className="accent">
        <path d="M8 42l20 11 28-17" />
        <circle cx="30" cy="29" r="2.6" />
        <circle cx="37" cy="25" r="2.6" />
      </g>
    </>
  ),
  canMilkBlend: can(<path d="M32 26c-4 5-6 8-6 11a6 6 0 0 0 12 0c0-3-2-6-6-11z" />),
  canFrappe: can(
    <>
      <path d="M32 25v18M24 30l16 8M40 30l-16 8" />
    </>,
  ),
  canIce: can(
    <>
      <rect x="25" y="27" width="8" height="8" rx="1.5" />
      <rect x="31" y="34" width="8" height="8" rx="1.5" />
    </>,
  ),
  canJuice: can(
    <>
      <circle cx="32" cy="34" r="8" />
      <path d="M32 26v16M24 34h16M26.5 28.5l11 11M37.5 28.5l-11 11" />
    </>,
  ),
  turkish: (
    <>
      <path d="M15 21h28l-2 4H17z" />
      <path d="M18 25h22l-2 25a7 7 0 0 1-7 6h-4a7 7 0 0 1-7-6z" />
      <path d="M41 31l17-8" />
      <g className="accent">
        <path d="M24 9c-2 2.5 2 4 0 7M31 7c-2 2.5 2 4 0 7" />
      </g>
    </>
  ),
  beans: (
    <>
      <path d="M15 14h34l4 43H11z" />
      <path d="M15 14l5 7h24l5-7" />
      <g className="accent">
        <ellipse cx="32" cy="40" rx="7.5" ry="10.5" transform="rotate(-25 32 40)" />
        <path d="M28 31c4 4 4 13 8 18" />
      </g>
    </>
  ),
  specialty: (
    <>
      <path d="M9 12h46" />
      <path d="M14 12h36L38 33H26z" />
      <path d="M22 39h20v13a5 5 0 0 1-5 5H27a5 5 0 0 1-5-5z" />
      <path d="M22 44h20" opacity=".55" />
      <g className="accent">
        <path d="M32 33v3" />
        <path d="M50 5c-6 0-8 2-10 7" />
      </g>
    </>
  ),
  extras: (
    <>
      <path d="M22 27h20v27a3 3 0 0 1-3 3H25a3 3 0 0 1-3-3z" />
      <path d="M27 19h10v8H27z" />
      <path d="M32 19v-9h11v4" />
      <g className="accent">
        <path d="M22 36h20v11H22z" />
      </g>
    </>
  ),
}

interface Props {
  name: IllustrationKey
  className?: string
  title?: string
}

export function CategoryIllustration({ name, className, title }: Props) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`illus ${className ?? ''}`}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      {art[name]}
    </svg>
  )
}
