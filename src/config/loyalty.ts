/**
 * Loyalty stamp card rules – shared by the website and the server (server/loyalty-api.ts).
 * Change a number here, push, and both sides follow.
 */
export const loyaltyRules = {
  /** Smallest bill (EGP) that earns one stamp. */
  minBill: 500,
  /** Stamps needed; the visit after the last stamp is the free drink. */
  stampsForReward: 5,
} as const
