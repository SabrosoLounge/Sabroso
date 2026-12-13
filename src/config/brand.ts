/**
 * Brand settings: names, wording and colours used across the site.
 * Colours are mirrored as CSS variables in src/index.css (@theme block).
 */
export const brand = {
  name: 'SABROSO Lounge',
  shortName: 'SABROSO',
  subtitle: 'Lounge and Coffee House',
  tagline: 'Your Daily Coffee Destination',
  /** Shown in browser tabs and search results. */
  seo: {
    homeTitle: 'SABROSO Lounge – Lounge and Coffee House',
    homeDescription:
      'SABROSO Lounge – Lounge and Coffee House. Browse our digital menu, follow us on Instagram, TikTok and Facebook, and leave us a Google review.',
    menuTitle: 'Menu – SABROSO Lounge',
    menuDescription:
      'The full SABROSO Lounge menu: hot drinks, iced coffee, milk blends, frappuccino, bakery, pizza, desserts, specialty coffee and more. Prices in EGP.',
  },
  logo: {
    /** Logo on black, used in headers. Source: assets-source/logo (do not edit the mark). */
    wordmark: '/brand/logo.webp',
    wordmarkPng: '/brand/logo.png',
    /** Logo centred on a black square, used in round avatars. */
    badge: '/brand/logo-badge.webp',
    alt: 'SABROSO Premium Coffee logo',
  },
  colors: {
    black: '#0a0a0b',
    red: '#c8141e',
    white: '#f6f3ef',
  },
} as const
