/**
 * Cloudflare Pages Function: the loyalty API at /api/* (rules live in server/loyalty-api.ts).
 *
 * Secrets (Cloudflare dashboard → Workers & Pages → sabroso-lounge → Settings → Variables and Secrets):
 *   DATABASE_URL    Neon connection string
 *   STAFF_PIN       PIN cashiers type to add stamps (6+ digits recommended)
 *   ADMIN_PASSWORD  password for /admin (12+ characters recommended)
 */
import { neon } from '@neondatabase/serverless'
import { createLoyaltyApi } from '../../server/loyalty-api.ts'

type Env = { DATABASE_URL?: string; STAFF_PIN?: string; ADMIN_PASSWORD?: string }

let handle: ReturnType<typeof createLoyaltyApi> | undefined

export async function onRequest(context: { request: Request; env: Env }): Promise<Response> {
  const { request, env } = context
  if (!handle) {
    if (!env.DATABASE_URL) {
      return new Response(JSON.stringify({ error: 'database_not_configured' }), {
        status: 503,
        headers: { 'content-type': 'application/json' },
      })
    }
    const db = neon(env.DATABASE_URL)
    handle = createLoyaltyApi((text, params) => db.query(text, params ?? []) as Promise<Record<string, unknown>[]>, {
      STAFF_PIN: env.STAFF_PIN,
      ADMIN_PASSWORD: env.ADMIN_PASSWORD,
    })
  }
  return handle(request, request.headers.get('cf-connecting-ip') ?? '')
}
