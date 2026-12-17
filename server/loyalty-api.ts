/**
 * SABROSO loyalty stamp card – the whole server side.
 *
 * Runs as ONE Cloudflare Pages Function (functions/api/[[path]].ts) at /api/*, and locally inside
 * `npm run dev` / the tests against an in-memory Postgres (PGlite). It never talks to the
 * database directly: it only receives a `sql(text, params)` function, so the same code runs
 * on Neon (production) and PGlite (tests).
 *
 * Rules (src/config/loyalty.ts holds the same numbers for the UI):
 *   - 1 stamp per bill of MIN_BILL EGP or more, added by staff only (PIN).
 *   - After STAMPS_FOR_REWARD stamps the next visit is a free drink; redeeming resets the card.
 *
 * Security:
 *   - Customers only ever get their own card (random 128-bit card token, no listing).
 *   - Staff actions need a session from the staff PIN (STAFF_PIN env var); the admin list needs
 *     a session from ADMIN_PASSWORD. Sessions are random tokens stored hashed in the database.
 *   - Failed PIN/password attempts are rate limited per IP and globally.
 */
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { loyaltyRules } from '../src/config/loyalty.ts'

export type Row = Record<string, unknown>
export type Sql = (text: string, params?: unknown[]) => Promise<Row[]>

export interface ApiEnv {
  STAFF_PIN?: string
  ADMIN_PASSWORD?: string
}

const { minBill: MIN_BILL, stampsForReward: GOAL } = loyaltyRules
const DUPLICATE_WINDOW_MIN = 5 // a second stamp on the same card within 5 minutes is refused (double scan)
const UNDO_WINDOW_MIN = 15
const STAFF_SESSION_HOURS = 12
const ADMIN_SESSION_HOURS = 8
const LOGIN_FAILS_PER_IP = 8 // per 15 minutes
const LOGIN_FAILS_GLOBAL = 40 // per 15 minutes, all IPs together
const REGISTRATIONS_PER_IP = 30 // per hour (café Wi-Fi shares one IP)

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS loyalty_customers (
     id              serial PRIMARY KEY,
     card_token      text NOT NULL UNIQUE,
     name            text NOT NULL,
     mobile          text NOT NULL UNIQUE,
     stamps          int  NOT NULL DEFAULT 0,
     total_stamps    int  NOT NULL DEFAULT 0,
     rewards_redeemed int NOT NULL DEFAULT 0,
     last_visit_at   timestamptz,
     last_stamp_at   timestamptz,
     created_at      timestamptz NOT NULL DEFAULT now()
   )`,
  `CREATE TABLE IF NOT EXISTS loyalty_events (
     id          serial PRIMARY KEY,
     customer_id int NOT NULL REFERENCES loyalty_customers(id) ON DELETE CASCADE,
     kind        text NOT NULL CHECK (kind IN ('stamp', 'redeem')),
     bill_amount int,
     staff_role  text NOT NULL,
     created_at  timestamptz NOT NULL DEFAULT now(),
     undone_at   timestamptz
   )`,
  `CREATE INDEX IF NOT EXISTS loyalty_events_customer ON loyalty_events (customer_id, created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS loyalty_sessions (
     token_hash text PRIMARY KEY,
     role       text NOT NULL CHECK (role IN ('staff', 'admin')),
     expires_at timestamptz NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS loyalty_attempts (
     id         serial PRIMARY KEY,
     ip         text NOT NULL,
     kind       text NOT NULL,
     created_at timestamptz NOT NULL DEFAULT now()
   )`,
  `CREATE INDEX IF NOT EXISTS loyalty_attempts_kind_time ON loyalty_attempts (kind, created_at)`,
]

class HttpError extends Error {
  status: number
  code: string
  constructor(status: number, code: string, message = code) {
    super(message)
    this.status = status
    this.code = code
  }
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex')
const newToken = (bytes: number) => randomBytes(bytes).toString('base64url')

function sameSecret(given: string, expected: string) {
  // Compare hashes so the comparison is constant-time and length-independent.
  return timingSafeEqual(Buffer.from(sha256(given)), Buffer.from(sha256(expected)))
}

/** Egyptian mobile → "01XXXXXXXXX". Accepts Arabic-Indic digits, spaces, +20 / 0020 prefixes. */
export function normalizeMobile(input: string): string | null {
  const ascii = input
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\s\-().]/g, '')
  const local = ascii.replace(/^(\+20|0020|20)(?=1)/, '0')
  return /^01[0125]\d{8}$/.test(local) ? local : null
}

export function normalizeName(input: string): string | null {
  const name = input.replace(/\s+/g, ' ').trim()
  return name.length >= 2 && name.length <= 60 && !/[<>]/.test(name) ? name : null
}

const maskMobile = (m: string) => `${m.slice(0, 3)}•••••${m.slice(-3)}`
const iso = (v: unknown) => (v instanceof Date ? v.toISOString() : v == null ? null : new Date(String(v)).toISOString())

function publicCard(r: Row) {
  const stamps = Number(r.stamps)
  return {
    name: String(r.name),
    mobile: maskMobile(String(r.mobile)),
    stamps,
    goal: GOAL,
    rewardReady: stamps >= GOAL,
    rewardsRedeemed: Number(r.rewards_redeemed),
    lastVisit: iso(r.last_visit_at),
    memberSince: iso(r.created_at),
  }
}

export function createLoyaltyApi(sql: Sql, env: ApiEnv) {
  let ready: Promise<void> | null = null
  const ensureSchema = () =>
    (ready ??= (async () => {
      for (const stmt of SCHEMA) await sql(stmt)
    })().catch((e) => {
      ready = null
      throw e
    }))

  async function countAttempts(kind: string, minutes: number, ip?: string) {
    const rows = await sql(
      `SELECT count(*)::int AS n FROM loyalty_attempts
        WHERE kind = $1 AND created_at > now() - make_interval(mins => $2) AND ($3::text IS NULL OR ip = $3)`,
      [kind, minutes, ip ?? null],
    )
    return Number(rows[0]?.n ?? 0)
  }

  async function session(req: Request, roles: ('staff' | 'admin')[]) {
    const auth = req.headers.get('authorization') ?? ''
    const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : ''
    if (!token) throw new HttpError(401, 'login_required')
    const rows = await sql(`SELECT role FROM loyalty_sessions WHERE token_hash = $1 AND expires_at > now()`, [sha256(token)])
    const role = rows[0]?.role as 'staff' | 'admin' | undefined
    if (!role) throw new HttpError(401, 'login_required')
    if (!roles.includes(role)) throw new HttpError(403, 'forbidden')
    return { role, tokenHash: sha256(token) }
  }

  async function findCard(token: unknown) {
    if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{16,64}$/.test(token)) throw new HttpError(404, 'card_not_found')
    const rows = await sql(`SELECT * FROM loyalty_customers WHERE card_token = $1`, [token])
    if (!rows[0]) throw new HttpError(404, 'card_not_found')
    return rows[0]
  }

  async function recentEvents(customerId: unknown) {
    const rows = await sql(
      `SELECT id, kind, bill_amount, created_at, undone_at FROM loyalty_events
        WHERE customer_id = $1 ORDER BY created_at DESC, id DESC LIMIT 10`,
      [customerId],
    )
    return rows.map((e) => ({
      id: Number(e.id),
      kind: String(e.kind),
      bill: e.bill_amount == null ? null : Number(e.bill_amount),
      at: iso(e.created_at),
      undone: e.undone_at != null,
    }))
  }

  async function staffCard(r: Row) {
    return { ...publicCard(r), token: String(r.card_token), events: await recentEvents(r.id) }
  }

  async function body(req: Request): Promise<Record<string, unknown>> {
    try {
      const b = await req.json()
      return b && typeof b === 'object' ? (b as Record<string, unknown>) : {}
    } catch {
      throw new HttpError(400, 'bad_request')
    }
  }

  // ---------------------------------------------------------------- routes
  const routes: Record<string, (req: Request, ip: string, url: URL) => Promise<Response>> = {
    'GET health': async () => {
      let db = false
      try {
        await ensureSchema()
        await sql('SELECT 1')
        db = true
      } catch {
        db = false
      }
      return json(200, {
        ok: db && !!env.STAFF_PIN && !!env.ADMIN_PASSWORD,
        db,
        staffPinSet: (env.STAFF_PIN ?? '').length >= 4,
        adminPasswordSet: (env.ADMIN_PASSWORD ?? '').length >= 8,
      })
    },

    'GET rules': async () => json(200, loyaltyRules),

    'POST register': async (req, ip) => {
      const b = await body(req)
      const name = normalizeName(String(b.name ?? ''))
      const mobile = normalizeMobile(String(b.mobile ?? ''))
      if (!name) throw new HttpError(400, 'invalid_name')
      if (!mobile) throw new HttpError(400, 'invalid_mobile')
      if ((await countAttempts('register', 60, ip)) >= REGISTRATIONS_PER_IP) throw new HttpError(429, 'too_many_attempts')
      await sql(`INSERT INTO loyalty_attempts (ip, kind) VALUES ($1, 'register')`, [ip])
      const token = newToken(16)
      const rows = await sql(
        `INSERT INTO loyalty_customers (card_token, name, mobile) VALUES ($1, $2, $3)
         ON CONFLICT (mobile) DO NOTHING RETURNING *`,
        [token, name, mobile],
      )
      // Never hand out an existing card to whoever types the number: staff can restore it.
      if (!rows[0]) throw new HttpError(409, 'mobile_exists')
      return json(201, { token, card: publicCard(rows[0]) })
    },

    'GET card': async (_req, _ip, url) => json(200, { card: publicCard(await findCard(url.searchParams.get('token'))) }),

    'POST login': async (req, ip) => {
      const b = await body(req)
      const role = b.role === 'admin' ? 'admin' : 'staff'
      const secret = role === 'admin' ? env.ADMIN_PASSWORD : env.STAFF_PIN
      if (!secret || secret.length < (role === 'admin' ? 8 : 4)) throw new HttpError(503, 'not_configured')
      if (
        (await countAttempts('login-fail', 15, ip)) >= LOGIN_FAILS_PER_IP ||
        (await countAttempts('login-fail', 15)) >= LOGIN_FAILS_GLOBAL
      ) {
        throw new HttpError(429, 'too_many_attempts')
      }
      const given = String(b.secret ?? '')
      if (!given || !sameSecret(given, secret)) {
        await sql(`INSERT INTO loyalty_attempts (ip, kind) VALUES ($1, 'login-fail')`, [ip])
        throw new HttpError(401, 'wrong_secret')
      }
      await sql(`DELETE FROM loyalty_sessions WHERE expires_at < now()`)
      await sql(`DELETE FROM loyalty_attempts WHERE created_at < now() - interval '2 days'`)
      const token = newToken(32)
      const hours = role === 'admin' ? ADMIN_SESSION_HOURS : STAFF_SESSION_HOURS
      const rows = await sql(
        `INSERT INTO loyalty_sessions (token_hash, role, expires_at) VALUES ($1, $2, now() + make_interval(hours => $3))
         RETURNING expires_at`,
        [sha256(token), role, hours],
      )
      return json(200, { token, role, expiresAt: iso(rows[0].expires_at) })
    },

    'POST logout': async (req) => {
      try {
        const s = await session(req, ['staff', 'admin'])
        await sql(`DELETE FROM loyalty_sessions WHERE token_hash = $1`, [s.tokenHash])
      } catch {
        /* already logged out */
      }
      return json(200, { ok: true })
    },

    'GET staff/card': async (req, _ip, url) => {
      await session(req, ['staff', 'admin'])
      return json(200, { card: await staffCard(await findCard(url.searchParams.get('token'))) })
    },

    'GET staff/lookup': async (req, _ip, url) => {
      await session(req, ['staff', 'admin'])
      const mobile = normalizeMobile(url.searchParams.get('mobile') ?? '')
      if (!mobile) throw new HttpError(400, 'invalid_mobile')
      const rows = await sql(`SELECT * FROM loyalty_customers WHERE mobile = $1`, [mobile])
      if (!rows[0]) throw new HttpError(404, 'card_not_found')
      return json(200, { card: await staffCard(rows[0]) })
    },

    'POST staff/stamp': async (req) => {
      const s = await session(req, ['staff', 'admin'])
      const b = await body(req)
      const bill = Number(b.bill)
      if (!Number.isFinite(bill) || bill < MIN_BILL || bill > 1_000_000) throw new HttpError(400, 'bill_too_low')
      const card = await findCard(b.token)
      const rows = await sql(
        `WITH u AS (
           UPDATE loyalty_customers
              SET stamps = stamps + 1, total_stamps = total_stamps + 1, last_visit_at = now(), last_stamp_at = now()
            WHERE id = $1 AND stamps < $2
              AND (last_stamp_at IS NULL OR last_stamp_at < now() - make_interval(mins => $3))
           RETURNING *),
         e AS (INSERT INTO loyalty_events (customer_id, kind, bill_amount, staff_role)
               SELECT id, 'stamp', $4, $5 FROM u)
         SELECT * FROM u`,
        [card.id, GOAL, DUPLICATE_WINDOW_MIN, Math.round(bill), s.role],
      )
      if (!rows[0]) {
        if (Number(card.stamps) >= GOAL) throw new HttpError(409, 'reward_ready')
        throw new HttpError(409, 'already_stamped')
      }
      return json(200, { card: await staffCard(rows[0]) })
    },

    'POST staff/redeem': async (req) => {
      const s = await session(req, ['staff', 'admin'])
      const b = await body(req)
      const card = await findCard(b.token)
      const rows = await sql(
        `WITH u AS (
           UPDATE loyalty_customers
              SET stamps = 0, rewards_redeemed = rewards_redeemed + 1, last_visit_at = now()
            WHERE id = $1 AND stamps >= $2
           RETURNING *),
         e AS (INSERT INTO loyalty_events (customer_id, kind, staff_role) SELECT id, 'redeem', $3 FROM u)
         SELECT * FROM u`,
        [card.id, GOAL, s.role],
      )
      if (!rows[0]) throw new HttpError(409, 'not_enough_stamps')
      return json(200, { card: await staffCard(rows[0]) })
    },

    'POST staff/undo': async (req) => {
      await session(req, ['staff', 'admin'])
      const b = await body(req)
      const card = await findCard(b.token)
      const last = (
        await sql(
          `SELECT id, kind FROM loyalty_events
            WHERE customer_id = $1 AND undone_at IS NULL AND created_at > now() - make_interval(mins => $2)
            ORDER BY created_at DESC, id DESC LIMIT 1`,
          [card.id, UNDO_WINDOW_MIN],
        )
      )[0]
      if (!last) throw new HttpError(409, 'nothing_to_undo')
      await sql(`UPDATE loyalty_events SET undone_at = now() WHERE id = $1`, [last.id])
      const restore =
        last.kind === 'stamp'
          ? `stamps = greatest(stamps - 1, 0), total_stamps = greatest(total_stamps - 1, 0), last_stamp_at = NULL`
          : `stamps = $2, rewards_redeemed = greatest(rewards_redeemed - 1, 0)`
      await sql(
        `UPDATE loyalty_customers SET ${restore},
            last_visit_at = (SELECT max(created_at) FROM loyalty_events WHERE customer_id = $1 AND undone_at IS NULL)
          WHERE id = $1`,
        last.kind === 'stamp' ? [card.id] : [card.id, GOAL],
      )
      return json(200, { card: await staffCard(await findCard(b.token)) })
    },

    'GET admin/customers': async (req) => {
      await session(req, ['admin'])
      const rows = await sql(
        `SELECT c.*,
                (SELECT count(*)::int FROM loyalty_events e WHERE e.customer_id = c.id AND e.undone_at IS NULL) AS visits,
                CASE WHEN c.last_visit_at IS NULL THEN NULL
                     ELSE floor(extract(epoch FROM now() - c.last_visit_at) / 86400)::int END AS days_since
           FROM loyalty_customers c
          ORDER BY c.last_visit_at DESC NULLS LAST, c.created_at DESC`,
      )
      return json(200, {
        goal: GOAL,
        generatedAt: new Date().toISOString(),
        customers: rows.map((r) => ({
          id: Number(r.id),
          name: String(r.name),
          mobile: String(r.mobile),
          stamps: Number(r.stamps),
          visits: Number(r.visits),
          rewardsRedeemed: Number(r.rewards_redeemed),
          lastVisit: iso(r.last_visit_at),
          daysSince: r.days_since == null ? null : Number(r.days_since),
          joined: iso(r.created_at),
        })),
      })
    },

    'POST admin/delete': async (req) => {
      await session(req, ['admin'])
      const b = await body(req)
      const id = Number(b.id)
      if (!Number.isInteger(id)) throw new HttpError(400, 'bad_request')
      const rows = await sql(`DELETE FROM loyalty_customers WHERE id = $1 RETURNING id`, [id])
      if (!rows[0]) throw new HttpError(404, 'card_not_found')
      return json(200, { ok: true })
    },
  }

  return async function handle(req: Request, ip: string): Promise<Response> {
    const url = new URL(req.url)
    const route = url.pathname.replace(/^\/(\.netlify\/functions\/)?api\/?/, '').replace(/\/$/, '')
    const fn = routes[`${req.method} ${route}`]
    if (!fn) return json(404, { error: 'not_found' })
    try {
      if (route !== 'health') await ensureSchema()
      return await fn(req, ip || 'unknown', url)
    } catch (e) {
      if (e instanceof HttpError) return json(e.status, { error: e.code })
      console.error('[loyalty-api]', e)
      return json(500, { error: 'server_error' })
    }
  }
}
