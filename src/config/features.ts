/**
 * Feature switches. The current release is a digital menu + brand landing page only.
 * Future modules (ordering, cart, POS sync, admin) plug in behind these flags.
 * See docs/ARCHITECTURE.md → "Roadmap hooks".
 */
export const features = {
  menuSearch: true,
  /** Not implemented yet. Reserved for online ordering / cart. */
  ordering: false,
} as const
