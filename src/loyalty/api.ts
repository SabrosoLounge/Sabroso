/** Browser side of the loyalty API (server/loyalty-api.ts) plus what this phone remembers. */

export interface PublicCard {
  name: string
  mobile: string
  stamps: number
  goal: number
  rewardReady: boolean
  rewardsRedeemed: number
  lastVisit: string | null
  memberSince: string | null
}

export interface CardEvent {
  id: number
  kind: 'stamp' | 'redeem'
  bill: number | null
  at: string
  undone: boolean
}

export interface StaffCard extends PublicCard {
  token: string
  events: CardEvent[]
}

export interface AdminCustomer {
  id: number
  name: string
  mobile: string
  stamps: number
  visits: number
  rewardsRedeemed: number
  lastVisit: string | null
  daysSince: number | null
  joined: string
}

export interface Session {
  token: string
  role: 'staff' | 'admin'
  expiresAt: string
}

export class ApiError extends Error {
  code: string
  status: number
  constructor(code: string, status: number) {
    super(code)
    this.code = code
    this.status = status
  }
}

async function request<T>(method: 'GET' | 'POST', path: string, opts: { body?: unknown; session?: Session | null } = {}) {
  const headers: Record<string, string> = {}
  if (opts.body !== undefined) headers['content-type'] = 'application/json'
  if (opts.session) headers.authorization = `Bearer ${opts.session.token}`
  let res: Response
  try {
    res = await fetch(`/api/${path}`, {
      method,
      headers,
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
      cache: 'no-store',
    })
  } catch {
    throw new ApiError('network', 0)
  }
  let data: unknown = null
  try {
    data = await res.json()
  } catch {
    /* not JSON (e.g. host error page) */
  }
  if (!res.ok) throw new ApiError((data as { error?: string } | null)?.error ?? 'server_error', res.status)
  return data as T
}

export const loyaltyApi = {
  register: (name: string, mobile: string) => request<{ token: string; card: PublicCard }>('POST', 'register', { body: { name, mobile } }),
  card: (token: string) => request<{ card: PublicCard }>('GET', `card?token=${encodeURIComponent(token)}`),
  login: (role: 'staff' | 'admin', secret: string) => request<Session>('POST', 'login', { body: { role, secret } }),
  logout: (session: Session) => request('POST', 'logout', { session }),
  staffCard: (s: Session, token: string) => request<{ card: StaffCard }>('GET', `staff/card?token=${encodeURIComponent(token)}`, { session: s }),
  lookup: (s: Session, mobile: string) => request<{ card: StaffCard }>('GET', `staff/lookup?mobile=${encodeURIComponent(mobile)}`, { session: s }),
  stamp: (s: Session, token: string, bill: number) => request<{ card: StaffCard }>('POST', 'staff/stamp', { session: s, body: { token, bill } }),
  redeem: (s: Session, token: string) => request<{ card: StaffCard }>('POST', 'staff/redeem', { session: s, body: { token } }),
  undo: (s: Session, token: string) => request<{ card: StaffCard }>('POST', 'staff/undo', { session: s, body: { token } }),
  customers: (s: Session) => request<{ goal: number; generatedAt: string; customers: AdminCustomer[] }>('GET', 'admin/customers', { session: s }),
  deleteCustomer: (s: Session, id: number) => request('POST', 'admin/delete', { session: s, body: { id } }),
}

// ---------------------------------------------------------------- this phone's memory
const CARD_KEY = 'sabroso.loyalty.card'
const sessionKey = (role: Session['role']) => `sabroso.loyalty.${role}`

function read(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    /* private mode: the card URL still works */
  }
}

export const savedCard = {
  get: () => read(CARD_KEY),
  set: (token: string) => write(CARD_KEY, token),
  clear: () => write(CARD_KEY, null),
}

export const savedSession = {
  get(role: Session['role']): Session | null {
    const raw = read(sessionKey(role))
    if (!raw) return null
    try {
      const s = JSON.parse(raw) as Session
      return s.role === role && new Date(s.expiresAt).getTime() > Date.now() ? s : null
    } catch {
      return null
    }
  },
  set: (s: Session) => write(sessionKey(s.role), JSON.stringify(s)),
  clear: (role: Session['role']) => write(sessionKey(role), null),
}

/** Address encoded in the customer's card QR: opens the cashier screen for that card. */
export const staffCardUrl = (token: string) => `${window.location.origin}/s/${token}`
/** Address that opens a customer's card (used to restore it on a new phone). */
export const customerCardUrl = (token: string) => `${window.location.origin}/card/${token}`
