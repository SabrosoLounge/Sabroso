/**
 * Tests the loyalty API end to end against an in-memory Postgres (PGlite), no account needed.
 *
 *   npm run test:loyalty
 *
 * Covers: registration and validation, the 500 EGP rule, 5 stamps → free drink, double-scan
 * protection, undo, staff PIN / admin password, rate limiting, and that customers can't stamp.
 */
import { PGlite } from '@electric-sql/pglite'
import { createLoyaltyApi, normalizeMobile } from '../server/loyalty-api.ts'

const db = new PGlite()
const sql = async (text, params = []) => (await db.query(text, params)).rows
// Local test values only (not the real PIN/password, which live in Cloudflare settings).
const env = { STAFF_PIN: '246810', ADMIN_PASSWORD: 'test-admin-password' }
const handle = createLoyaltyApi(sql, env)

let failures = 0
let passes = 0
function check(name, cond, detail = '') {
  if (cond) passes++
  else {
    failures++
    console.log(`FAIL  ${name} ${detail}`)
  }
}

async function call(method, path, { body, token, ip = '10.0.0.1' } = {}) {
  const headers = { 'content-type': 'application/json' }
  if (token) headers.authorization = `Bearer ${token}`
  const res = await handle(
    new Request(`https://test.local/api/${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined }),
    ip,
  )
  return { status: res.status, data: await res.json() }
}
const backdateStamp = (token) =>
  sql(`UPDATE loyalty_customers SET last_stamp_at = now() - interval '10 minutes' WHERE card_token = $1`, [token])

// ---- mobile normalisation
check('mobile plain', normalizeMobile('01012345678') === '01012345678')
check('mobile +20 spaced', normalizeMobile('+20 101 234 5678') === '01012345678')
check('mobile arabic digits', normalizeMobile('٠١٠١٢٣٤٥٦٧٨') === '01012345678')
check('mobile 0020', normalizeMobile('00201512345678') === '01512345678')
check('mobile rejects 013', normalizeMobile('01312345678') === null)
check('mobile rejects short', normalizeMobile('0101234567') === null)

// ---- health + registration
let r = await call('GET', 'health')
check('health ok', r.status === 200 && r.data.ok && r.data.db && r.data.staffPinSet && r.data.adminPasswordSet, JSON.stringify(r.data))

r = await call('POST', 'register', { body: { name: 'A', mobile: '01012345678' } })
check('register rejects 1-letter name', r.status === 400 && r.data.error === 'invalid_name')
r = await call('POST', 'register', { body: { name: 'Mona', mobile: '12345' } })
check('register rejects bad mobile', r.status === 400 && r.data.error === 'invalid_mobile')

r = await call('POST', 'register', { body: { name: '  منى   أحمد ', mobile: '+20 101 234 5678' } })
check('register ok', r.status === 201 && r.data.token && r.data.card.stamps === 0, JSON.stringify(r.data))
const card = r.data.token
check('register trims Arabic name', r.data.card.name === 'منى أحمد', r.data.card.name)
check('card shows masked mobile only', r.data.card.mobile === '010•••••678' && !JSON.stringify(r.data).includes('01012345678'))

r = await call('POST', 'register', { body: { name: 'Someone else', mobile: '01012345678' } })
check('same mobile cannot get the existing card', r.status === 409 && r.data.error === 'mobile_exists' && !r.data.token)

r = await call('GET', `card?token=${card}`)
check('customer can read own card', r.status === 200 && r.data.card.name === 'منى أحمد')
r = await call('GET', 'card?token=doesnotexist1234567')
check('unknown card 404', r.status === 404)

// ---- customers cannot stamp
r = await call('POST', 'staff/stamp', { body: { token: card, bill: 600 } })
check('stamp without login refused', r.status === 401)
r = await call('POST', 'staff/stamp', { body: { token: card, bill: 600 }, token: 'made-up-session-token' })
check('stamp with fake session refused', r.status === 401)

// ---- staff login
r = await call('POST', 'login', { body: { role: 'staff', secret: '000000' } })
check('wrong PIN refused', r.status === 401 && r.data.error === 'wrong_secret')
r = await call('POST', 'login', { body: { role: 'staff', secret: env.STAFF_PIN } })
check('staff login ok', r.status === 200 && r.data.role === 'staff' && r.data.token)
const staff = r.data.token

r = await call('GET', 'admin/customers', { token: staff })
check('staff cannot open admin list', r.status === 403)

// ---- stamping rules
r = await call('POST', 'staff/stamp', { body: { token: card, bill: 499 }, token: staff })
check('bill 499 refused', r.status === 400 && r.data.error === 'bill_too_low')
r = await call('POST', 'staff/stamp', { body: { token: card, bill: 500 }, token: staff })
check('bill 500 stamps', r.status === 200 && r.data.card.stamps === 1, JSON.stringify(r.data))
r = await call('POST', 'staff/stamp', { body: { token: card, bill: 900 }, token: staff })
check('second scan within 5 min refused', r.status === 409 && r.data.error === 'already_stamped')

for (let i = 2; i <= 5; i++) {
  await backdateStamp(card)
  r = await call('POST', 'staff/stamp', { body: { token: card, bill: 750 }, token: staff })
  check(`stamp ${i}`, r.status === 200 && r.data.card.stamps === i, JSON.stringify(r.data))
}
check('reward ready after 5', r.data.card.rewardReady === true)
await backdateStamp(card)
r = await call('POST', 'staff/stamp', { body: { token: card, bill: 750 }, token: staff })
check('6th stamp refused – redeem first', r.status === 409 && r.data.error === 'reward_ready')

r = await call('GET', `card?token=${card}`)
check('customer sees reward ready', r.data.card.rewardReady === true && r.data.card.stamps === 5)

r = await call('POST', 'staff/redeem', { body: { token: card }, token: staff })
check('redeem resets card', r.status === 200 && r.data.card.stamps === 0 && r.data.card.rewardsRedeemed === 1)
r = await call('POST', 'staff/redeem', { body: { token: card }, token: staff })
check('cannot redeem twice', r.status === 409 && r.data.error === 'not_enough_stamps')

// ---- undo
r = await call('POST', 'staff/undo', { body: { token: card }, token: staff })
check('undo redeem restores 5 stamps', r.status === 200 && r.data.card.stamps === 5 && r.data.card.rewardsRedeemed === 0, JSON.stringify(r.data.card))
r = await call('POST', 'staff/redeem', { body: { token: card }, token: staff })
check('redeem again', r.status === 200 && r.data.card.stamps === 0)
await backdateStamp(card)
r = await call('POST', 'staff/stamp', { body: { token: card, bill: 520 }, token: staff })
r = await call('POST', 'staff/undo', { body: { token: card }, token: staff })
check('undo stamp', r.status === 200 && r.data.card.stamps === 0 && r.data.card.events[0].undone === true)
r = await call('POST', 'staff/stamp', { body: { token: card, bill: 520 }, token: staff })
check('can stamp right after undo (mistake fixed)', r.status === 200 && r.data.card.stamps === 1)

// ---- lookup by mobile (lost phone)
r = await call('GET', `staff/lookup?mobile=${encodeURIComponent('010 1234 5678')}`, { token: staff })
check('staff lookup by mobile returns card', r.status === 200 && r.data.card.token === card)
r = await call('GET', 'staff/lookup?mobile=01099999999', { token: staff })
check('lookup unknown mobile 404', r.status === 404)

// ---- admin
r = await call('POST', 'login', { body: { role: 'admin', secret: env.STAFF_PIN } })
check('staff PIN does not open admin', r.status === 401)
r = await call('POST', 'login', { body: { role: 'admin', secret: env.ADMIN_PASSWORD }, ip: '10.0.0.9' })
check('admin login ok', r.status === 200 && r.data.role === 'admin')
const admin = r.data.token

await call('POST', 'register', { body: { name: 'Old Customer', mobile: '01112345678' } })
await sql(`UPDATE loyalty_customers SET last_visit_at = now() - interval '30 days' WHERE mobile = '01112345678'`)
await call('POST', 'register', { body: { name: 'Never Visited', mobile: '01212345678' } })

r = await call('GET', 'admin/customers', { token: admin })
const list = r.data.customers
check('admin list has 3 customers', r.status === 200 && list.length === 3, JSON.stringify(r.data))
const mona = list.find((c) => c.mobile === '01012345678')
check('admin sees full mobile + visits', mona && mona.visits === 7 && mona.stamps === 1 && mona.rewardsRedeemed === 1, JSON.stringify(mona))
const old = list.find((c) => c.mobile === '01112345678')
check('days since last visit', old && old.daysSince === 30, JSON.stringify(old))
check('never visited has null last visit', list.find((c) => c.mobile === '01212345678').lastVisit === null)

r = await call('POST', 'admin/delete', { body: { id: old.id }, token: staff })
check('staff cannot delete', r.status === 403)
r = await call('POST', 'admin/delete', { body: { id: old.id }, token: admin })
check('admin delete', r.status === 200)

// ---- logout + rate limiting
r = await call('POST', 'logout', { token: staff })
r = await call('GET', `staff/card?token=${card}`, { token: staff })
check('session gone after logout', r.status === 401)

for (let i = 0; i < 8; i++) await call('POST', 'login', { body: { role: 'staff', secret: `11111${i}` }, ip: '10.0.0.66' })
r = await call('POST', 'login', { body: { role: 'staff', secret: env.STAFF_PIN }, ip: '10.0.0.66' })
check('IP locked after 8 wrong PINs (even with right PIN)', r.status === 429)
r = await call('POST', 'login', { body: { role: 'staff', secret: env.STAFF_PIN }, ip: '10.0.0.67' })
check('other IP still works', r.status === 200)

// ---- not configured
const bare = createLoyaltyApi(sql, {})
const res = await bare(new Request('https://t/api/login', { method: 'POST', body: JSON.stringify({ secret: 'x' }) }), '1.1.1.1')
check('missing STAFF_PIN → 503', res.status === 503)
r = await call('GET', 'nope')
check('unknown route 404', r.status === 404)

console.log(`\n${passes} passed, ${failures} failed`)
process.exit(failures ? 1 : 0)
