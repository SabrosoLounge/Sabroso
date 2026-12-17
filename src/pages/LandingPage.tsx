import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { brand } from '../config/brand.ts'
import { googleLinks, sitePaths, socialLinks, whatsapp, whatsappUrl } from '../config/links.ts'
import { BrandIcon, GoogleG, type BrandIconName } from '../components/BrandIcon.tsx'
import { CategoryIllustration } from '../components/CategoryIllustration.tsx'
import { ShareButton } from '../components/ShareButton.tsx'
import { currentYear } from '../lib/format.ts'
import { useDocumentMeta } from '../lib/useDocumentMeta.ts'

/*
 * The single printed QR code opens this page, so it carries everything a guest needs:
 * 3 big buttons (menu, loyalty card, Google review), WhatsApp + location, and socials.
 * Staff (/staff) and admin (/admin) pages are deliberately NOT linked from here.
 */

const socials: { key: BrandIconName & keyof typeof socialLinks; label: string; color: string }[] = [
  { key: 'instagram', label: 'Instagram', color: '#E1306C' },
  { key: 'tiktok', label: 'TikTok', color: '#000000' },
  { key: 'facebook', label: 'Facebook', color: '#0866FF' },
]

const Arrow = () => (
  <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-mute-2 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-bone" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m9 6 6 6-6 6" />
  </svg>
)

const StampIcon = () => (
  <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
    <circle cx="7.5" cy="12" r="1.6" />
    <circle cx="12" cy="12" r="1.6" />
    <circle cx="16.5" cy="12" r="1.6" strokeDasharray="2 1.6" />
  </svg>
)

const PinIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
)

/** Big bilingual button (loyalty card, Google review). */
function BigButton({ to, external, icon, title, titleAr, subtitle, accent, delay }: {
  to: string
  external?: boolean
  icon: ReactNode
  title: string
  titleAr: string
  subtitle: string
  accent: string
  delay: number
}) {
  const body = (
    <>
      <span
        className="grid size-14 shrink-0 place-items-center rounded-2xl border border-line bg-ink-2 text-bone transition-colors duration-300 group-hover:border-transparent group-hover:bg-(--accent) group-hover:text-white"
        style={{ '--accent': accent } as CSSProperties}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-[1.3rem] leading-tight font-semibold uppercase tracking-[0.06em] text-bone">{title}</span>
        <span className="ar block text-[1.05rem] leading-snug font-bold text-bone/90">{titleAr}</span>
        <span className="mt-0.5 block text-[0.8rem] text-mute">{subtitle}</span>
      </span>
      <Arrow />
    </>
  )
  const className = 'group press rise flex min-h-24 items-center gap-4 rounded-3xl border border-line bg-surface/80 p-4 pr-4 backdrop-blur-sm hover:border-line-strong hover:bg-surface-2/90'
  const style = { animationDelay: `${delay}ms` }
  return external ? (
    <a href={to} target="_blank" rel="noopener noreferrer" className={className} style={style}>
      {body}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  ) : (
    <Link to={to} className={className} style={style}>
      {body}
    </Link>
  )
}

/** Small button used in the WhatsApp / Location and socials rows. */
function SmallButton({ href, icon, label, labelAr, hover, delay, stacked }: {
  href: string
  /** Icon above the label (narrow socials row). */
  stacked?: boolean
  icon: ReactNode
  label: string
  labelAr?: string
  hover: string
  delay: number
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`press rise flex min-h-14 min-w-0 flex-1 items-center justify-center rounded-2xl border border-line bg-surface/80 text-bone backdrop-blur-sm hover:border-transparent hover:bg-(--hover) hover:text-white ${stacked ? 'flex-col gap-1 px-1 py-2.5' : 'gap-2 px-3 py-2.5'}`}
      style={{ '--hover': hover, animationDelay: `${delay}ms` } as CSSProperties}
    >
      {icon}
      <span className={`flex flex-col leading-tight ${stacked ? 'items-center' : 'items-start'}`}>
        <span className={stacked ? 'text-xs font-bold' : 'text-sm font-bold'}>{label}</span>
        {labelAr ? <span className="ar text-xs font-semibold opacity-80">{labelAr}</span> : null}
      </span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}

export function LandingPage() {
  useDocumentMeta(brand.seo.homeTitle, brand.seo.homeDescription)

  return (
    <div className="relative mx-auto flex min-h-dvh w-full max-w-[30rem] flex-col px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <div className="flex justify-end">
        <ShareButton title={brand.name} />
      </div>

      {/* Header */}
      <header className="rise -mt-4 flex flex-col items-center text-center">
        <div className="relative">
          <div className="absolute -inset-6 rounded-full bg-brand/25 blur-2xl" aria-hidden="true" />
          <img
            src={brand.logo.badge}
            alt={brand.logo.alt}
            width={120}
            height={120}
            className="relative size-30 rounded-full border border-brand/50 shadow-[0_0_0_6px_rgb(200_20_30/0.08),0_18px_50px_-12px_rgb(200_20_30/0.55)]"
            fetchPriority="high"
          />
        </div>
        <h1 className="mt-5 font-display text-[2.2rem] leading-none font-semibold uppercase tracking-[0.06em]">
          Sabroso <span className="text-brand-hot">Lounge</span>
        </h1>
        <p className="mt-2.5 text-[0.95rem] font-medium text-bone/85">{brand.subtitle}</p>
        <p className="mt-2.5 flex items-center gap-2.5 whitespace-nowrap text-[0.66rem] font-bold uppercase tracking-[0.2em] text-mute">
          <span className="rule-red" aria-hidden="true" />
          {brand.tagline}
          <span className="rule-red" aria-hidden="true" />
        </p>
      </header>

      <main className="mt-7 flex flex-col gap-3">
        {/* 1. Menu (featured) */}
        <Link
          to={sitePaths.menu}
          className="group press rise relative min-h-24 overflow-hidden rounded-3xl border border-brand/60 bg-gradient-to-br from-brand via-[#a20f18] to-brand-deep p-5 shadow-[0_24px_60px_-24px_rgb(200_20_30/0.8)]"
          style={{ animationDelay: '80ms' }}
        >
          <div className="pointer-events-none absolute -top-16 -right-10 size-48 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
          <CategoryIllustration
            name="hot"
            className="absolute -right-3 -bottom-4 size-32 text-white/25 [&_.accent]:text-white/40 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105"
          />
          <span className="relative block font-display text-[1.9rem] leading-tight font-semibold uppercase tracking-[0.05em] text-white">Menu</span>
          <span className="ar relative block text-[1.15rem] leading-snug font-bold text-white/90">المنيو</span>
          <span className="relative mt-1 block max-w-[15rem] text-sm text-white/80">
            Coffee, drinks, bakery, pizza & desserts – prices in EGP
          </span>
          <span className="relative mt-3 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-brand-deep">
            Open menu
            <svg viewBox="0 0 24 24" className="size-4 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
        </Link>

        {/* 2. Loyalty card: /loyalty opens the saved card if this phone already joined */}
        <BigButton
          to={sitePaths.loyalty}
          icon={<StampIcon />}
          title="Loyalty Card"
          titleAr="بطاقة الولاء"
          subtitle="Join or open my card · 5 stamps = 1 free drink"
          accent="var(--color-brand)"
          delay={120}
        />

        {/* 3. Google review */}
        <BigButton
          to={googleLinks.writeReview}
          external
          icon={<GoogleG className="size-7" />}
          title="Rate us on Google"
          titleAr="قيّمنا على جوجل"
          subtitle="Enjoyed your visit? Leave us a review"
          accent="#ffffff"
          delay={160}
        />

        {/* WhatsApp + location */}
        <div className="mt-2 flex gap-3">
          {whatsapp.enabled ? (
            <SmallButton
              href={whatsappUrl}
              icon={<BrandIcon name="whatsapp" className="size-6 shrink-0" />}
              label="WhatsApp"
              labelAr="واتساب"
              hover="#1DA851"
              delay={220}
            />
          ) : null}
          <SmallButton
            href={googleLinks.maps}
            icon={<PinIcon className="size-6 shrink-0" />}
            label="Location"
            labelAr="موقعنا"
            hover="var(--color-brand)"
            delay={250}
          />
        </div>

        {/* Socials */}
        <nav aria-label="Social media" className="flex gap-3">
          {socials.map((s, i) => (
            <SmallButton
              key={s.key}
              href={socialLinks[s.key]}
              icon={<BrandIcon name={s.key} className="size-5 shrink-0" />}
              label={s.label}
              hover={s.color}
              delay={290 + i * 40}
              stacked
            />
          ))}
        </nav>
      </main>

      <footer className="mt-auto pt-10 text-center text-xs text-mute-2">
        <p>© {currentYear} {brand.name}</p>
      </footer>
    </div>
  )
}
