import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { brand } from '../config/brand.ts'
import { googleLinks, sitePaths, socialHandles, socialLinks, whatsapp } from '../config/links.ts'
import { BrandIcon, GoogleG, type BrandIconName } from '../components/BrandIcon.tsx'
import { CategoryIllustration } from '../components/CategoryIllustration.tsx'
import { LinkCard } from '../components/LinkCard.tsx'
import { ShareButton } from '../components/ShareButton.tsx'
import { currentYear } from '../lib/format.ts'
import { useDocumentMeta } from '../lib/useDocumentMeta.ts'

const socials: { key: BrandIconName & keyof typeof socialLinks; label: string; color: string }[] = [
  { key: 'instagram', label: 'Instagram', color: '#E1306C' },
  { key: 'tiktok', label: 'TikTok', color: '#25F4EE' },
  { key: 'facebook', label: 'Facebook', color: '#0866FF' },
]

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
            width={136}
            height={136}
            className="relative size-34 rounded-full border border-brand/50 shadow-[0_0_0_6px_rgb(200_20_30/0.08),0_18px_50px_-12px_rgb(200_20_30/0.55)]"
            fetchPriority="high"
          />
        </div>
        <h1 className="mt-6 font-display text-[2.35rem] leading-none font-semibold uppercase tracking-[0.06em]">
          Sabroso <span className="text-brand-hot">Lounge</span>
        </h1>
        <p className="mt-3 text-[0.95rem] font-medium text-bone/85">{brand.subtitle}</p>
        <p className="mt-3 flex items-center gap-2.5 whitespace-nowrap text-[0.66rem] font-bold uppercase tracking-[0.2em] text-mute">
          <span className="rule-red" aria-hidden="true" />
          {brand.tagline}
          <span className="rule-red" aria-hidden="true" />
        </p>

        {/* Social icons */}
        <nav aria-label="Social media" className="mt-6 flex items-center gap-3">
          {socials.map((s) => (
            <a
              key={s.key}
              href={socialLinks[s.key]}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${s.label} (opens in a new tab)`}
              className="press grid size-12 place-items-center rounded-full border border-line bg-surface/70 text-bone backdrop-blur hover:border-transparent hover:bg-(--hover) hover:text-white"
              style={{ '--hover': s.key === 'tiktok' ? '#000' : s.color } as CSSProperties}
            >
              <BrandIcon name={s.key} className="size-5" />
            </a>
          ))}
        </nav>
      </header>

      {/* Main cards */}
      <main className="mt-8 flex flex-col gap-3">
        {/* Featured: digital menu */}
        <Link
          to={sitePaths.menu}
          className="group press rise relative overflow-hidden rounded-3xl border border-brand/60 bg-gradient-to-br from-brand via-[#a20f18] to-brand-deep p-5 shadow-[0_24px_60px_-24px_rgb(200_20_30/0.8)]"
          style={{ animationDelay: '80ms' }}
        >
          <div className="pointer-events-none absolute -top-16 -right-10 size-48 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
          <CategoryIllustration
            name="hot"
            className="absolute -right-3 -bottom-4 size-32 text-white/25 [&_.accent]:text-white/40 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105"
          />
          <span className="relative block text-[0.68rem] font-bold uppercase tracking-[0.3em] text-white/75">Explore</span>
          <span className="relative mt-1 block font-display text-[1.9rem] leading-tight font-semibold uppercase tracking-[0.05em] text-white">
            Sabroso Digital Menu
          </span>
          <span className="relative mt-1 block max-w-[15rem] text-sm text-white/80">
            Coffee, drinks, bakery, pizza & desserts – all prices in EGP
          </span>
          <span className="relative mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-brand-deep">
            Open menu
            <svg viewBox="0 0 24 24" className="size-4 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
        </Link>

        <LinkCard
          title="Loyalty Card · بطاقة الولاء"
          subtitle="5 stamps = 1 free drink · ٥ أختام = مشروب مجاني"
          to={sitePaths.loyalty}
          accent="var(--color-brand)"
          icon={
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
              <circle cx="7.5" cy="12" r="1.6" />
              <circle cx="12" cy="12" r="1.6" />
              <circle cx="16.5" cy="12" r="1.6" strokeDasharray="2 1.6" />
            </svg>
          }
          delay={110}
        />

        <LinkCard
          title="Google Reviews"
          subtitle="Enjoyed your visit? Rate us"
          to={googleLinks.writeReview}
          external
          accent="#ffffff"
          icon={<GoogleG className="size-6" />}
          delay={140}
        />

        {socials.map((s, i) => (
          <LinkCard
            key={s.key}
            title={s.label}
            subtitle={socialHandles[s.key]}
            to={socialLinks[s.key]}
            external
            accent={s.key === 'tiktok' ? '#000000' : s.color}
            icon={<BrandIcon name={s.key} className="size-[1.35rem]" />}
            delay={200 + i * 60}
          />
        ))}

        {whatsapp.enabled && whatsapp.phone ? (
          <LinkCard
            title="WhatsApp"
            subtitle="Chat with us"
            to={`https://wa.me/${whatsapp.phone}?text=${encodeURIComponent(whatsapp.message)}`}
            external
            accent="#25D366"
            icon={<BrandIcon name="whatsapp" className="size-[1.35rem]" />}
            delay={380}
          />
        ) : null}
      </main>

      <footer className="mt-auto pt-10 text-center text-xs text-mute-2">
        <a
          href={googleLinks.business}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-mute transition-colors hover:text-bone"
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
            <circle cx="12" cy="9.5" r="2.5" />
          </svg>
          Find us on Google Maps
        </a>
        <p className="mt-2">© {currentYear} {brand.name}</p>
      </footer>
    </div>
  )
}
