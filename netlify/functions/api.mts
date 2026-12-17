/**
 * Netlify Function: the loyalty API at /api/* (see netlify.toml and server/loyalty-api.ts).
 *
 * Environment variables (Netlify → Site configuration → Environment variables):
 *   DATABASE_URL    Neon connection string (NETLIFY_DATABASE_URL also works)
 *   STAFF_PIN       PIN cashiers type to add stamps (6+ digits recommended)
 *   ADMIN_PASSWORD  password for /admin (12+ characters recommended)
 */
import { neon } from '@neondatabase/serverless'
import { createLoyaltyApi } from '../../server/loyalty-api.ts'

let handle: ReturnType<typeof createLoyaltyApi> | undefined

export default async function api(req: Request, context: { ip?: string }) {
  if (!handle) {
    const url = process.env.DATABASE_URL || process.env.NETLIFY_DATABASE_URL
    if (!url) {
      return new Response(JSON.stringify({ error: 'database_not_configured' }), {
        status: 503,
        headers: { 'content-type': 'application/json' },
      })
    }
    const db = neon(url)
    handle = createLoyaltyApi((text, params) => db.query(text, params ?? []) as Promise<Record<string, unknown>[]>, {
      STAFF_PIN: process.env.STAFF_PIN,
      ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
    })
  }
  return handle(req, context?.ip ?? req.headers.get('x-nf-client-connection-ip') ?? '')
}
