/**
 * Every external link on the site lives here. Edit this file only.
 *
 * Kept free of imports so build scripts (QR generator, redirect page) can read it
 * directly with Node.
 */

export const socialLinks = {
  instagram: 'https://www.instagram.com/sabrosolounge?dmpr=Mzl0MXYwd3dvMjN3',
  tiktok: 'https://www.tiktok.com/@sabroso.lounge?_r=1&_t=ZS-9CCgFa0EKWe',
  facebook: 'https://www.facebook.com/share/1ADaorBaZR/?mibextid=wwXIfr',
} as const

/** Labels shown under each social card (taken from the URLs above). */
export const socialHandles = {
  instagram: '@sabrosolounge',
  tiktok: '@sabroso.lounge',
  facebook: 'Sabroso Lounge',
} as const

export const googleLinks = {
  /**
   * Google Business / Maps link supplied by the owner.
   * Verified 2026-12-14: opens the "SABROSO" coffee shop profile
   * (El-Basatin Sharkeya, Cairo, Google knowledge-graph id /g/11sx086nxn).
   */
  business: 'https://share.google/MDePSYfnfVMZEGBSK',

  /** Google Place ID of the same profile (read from that page, then checked in Google Maps). */
  placeId: 'ChIJLU7q-tM5WBQRVeSaFmJYE-A',

  /**
   * Google's own "write a review" link for that Place ID. It opens the review form
   * (Google asks for sign-in first if the visitor isn't signed in).
   * To fall back to the business profile instead, set this to `googleLinks.business`'s value.
   */
  writeReview: 'https://search.google.com/local/writereview?placeid=ChIJLU7q-tM5WBQRVeSaFmJYE-A',

  /**
   * "Location" button: Google Maps for "SABROSO, El-Basatin Sharkeya, El Basatin" (owner's wording),
   * pinned to the Place ID above so it opens the exact profile (in the Maps app on phones).
   */
  maps: 'https://www.google.com/maps/search/?api=1&query=SABROSO%2C%20El-Basatin%20Sharkeya%2C%20El%20Basatin&query_place_id=ChIJLU7q-tM5WBQRVeSaFmJYE-A',
} as const

/** WhatsApp button on the homepage (number supplied by the owner 2026-12-17). Set enabled: false to hide it. */
export const whatsapp = {
  enabled: true,
  /** International format without "+" or spaces. */
  phone: '201080121418',
} as const

export const whatsappUrl = `https://wa.me/${whatsapp.phone}`

/** Internal site paths. QR codes point at these, so keep them stable. */
/**
 * The live website address (Cloudflare Pages free plan; the old sabroso-lounge.vercel.app redirects here). Used for canonical links, social-share
 * previews, robots.txt / sitemap.xml and the printed QR codes. If you move to your own domain,
 * change it here (or set SITE_URL in the host's settings) and regenerate the QR codes.
 */
export const productionUrl = 'https://sabroso-lounge.pages.dev'

export const sitePaths = {
  home: '/',
  menu: '/menu',
  /** Redirects to googleLinks.writeReview. Lets you change the review target without reprinting QR codes. */
  review: '/review',
  /** Loyalty stamp card: table QR → join page. */
  loyalty: '/loyalty',
  /** Customer's personal card: /card/<card token>. */
  card: '/card',
  /** Cashier screen; a customer's card QR opens /s/<card token>. */
  staff: '/staff',
  staffCard: '/s',
  /** Password-protected customer list. */
  admin: '/admin',
} as const
