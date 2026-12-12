import { randomBytes } from 'node:crypto'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { generateAuthenticationOptions, verifyAuthenticationResponse } from '@simplewebauthn/server'
import { rp } from '@/lib/passkey'
import { FloorError, bumpCounter, findTradersForSignIn, getTraderAuth, openSessionForTrader, ready, traderByCredentialId } from '@/lib/store'
import { SESSION_COOKIE, errorResponse, readJson } from '@/lib/session'

export const dynamic = 'force-dynamic'

// Short-lived sign-in challenges for visitors who are not signed in yet.
type Challenge = { value: string; at: number; traderId: string | null }
const g = globalThis as unknown as { __evzSignInChallenges?: Map<string, Challenge> }
const challenges = (g.__evzSignInChallenges ??= new Map<string, Challenge>())
const CHALLENGE_COOKIE = 'evz_signin'

const cookieBase = { httpOnly: true, secure: true, sameSite: 'none' as const, path: '/' }

function prune() {
  const now = Date.now()
  for (const [k, c] of challenges) if (now - c.at > 5 * 60_000) challenges.delete(k)
}

function resolveHandle(handle: unknown) {
  const matches = findTradersForSignIn(handle)
  if (matches.length === 0) throw new FloorError('No Evenzo account matches that name or Digital Tag. Check the spelling, or sign up as a new trader.', 404)
  if (matches.length > 1) throw new FloorError('More than one trader uses that name. Sign in with your Digital Tag (EVZ-XXXX-XXXX, shown on your Profile) or with your passkey.', 409)
  return matches[0]
}

// GET ?handle=<name or tag>  (handle optional -> discoverable passkey)
// -> { method: 'handle', trader } for an unverified account restored by name/tag
// -> { method: 'passkey', trader, options } when the account is verified (passkey proof required)
export async function GET(req: Request) {
  try {
    await ready()
    const handle = new URL(req.url).searchParams.get('handle')
    let traderId: string | null = null
    let trader: { name: string; tag: string } | null = null
    if (handle !== null) {
      const m = resolveHandle(handle)
      trader = { name: m.name, tag: m.tag }
      if (!m.verified) return NextResponse.json({ method: 'handle', trader }, { headers: { 'Cache-Control': 'no-store' } })
      traderId = m.id
    }
    const allow = traderId ? getTraderAuth(traderId).verified : null
    const opts = await generateAuthenticationOptions({
      rpID: rp(req).rpID,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...(allow ? { allowCredentials: [{ id: allow.credentialId, transports: allow.transports as any }] } : {}),
      userVerification: 'required',
    })
    prune()
    const id = randomBytes(24).toString('base64url')
    challenges.set(id, { value: opts.challenge, at: Date.now(), traderId })
    const res = NextResponse.json({ method: 'passkey', trader, options: opts }, { headers: { 'Cache-Control': 'no-store' } })
    res.cookies.set(CHALLENGE_COOKIE, id, { ...cookieBase, maxAge: 300 })
    return res
  } catch (error) {
    return errorResponse(error)
  }
}

async function setSession(sessionId: string, body: Record<string, unknown>) {
  const res = NextResponse.json(body)
  res.cookies.set(SESSION_COOKIE, sessionId, { ...cookieBase, maxAge: 60 * 60 * 24 * 30 })
  res.cookies.set(CHALLENGE_COOKIE, '', { ...cookieBase, maxAge: 0 })
  return res
}

// POST { handle } -> restore an UNVERIFIED existing account by name/tag
// POST { assertion } -> restore a verified account after a passkey check (bound to the account, or discoverable)
export async function POST(req: Request) {
  try {
    await ready()
    const body = await readJson(req)
    if (!body.assertion) {
      const m = resolveHandle(body.handle)
      if (m.verified) throw new FloorError('This account is verified — confirm it is you with your passkey to sign in.', 401)
      const { sessionId } = openSessionForTrader(m.id)
      return setSession(sessionId, { ok: true, trader: { name: m.name, tag: m.tag } })
    }
    const jar = await cookies()
    const cid = jar.get(CHALLENGE_COOKIE)?.value
    const ch = cid ? challenges.get(cid) : undefined
    if (cid) challenges.delete(cid)
    if (!ch || Date.now() - ch.at > 5 * 60_000) throw new FloorError('The sign-in check expired — try again', 400)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const assertion = body.assertion as any
    const credId = typeof assertion?.id === 'string' ? assertion.id : ''
    const ownerId = traderByCredentialId(credId)
    if (!ownerId || (ch.traderId && ch.traderId !== ownerId)) throw new FloorError('That passkey does not match this Evenzo account.', 401)
    const t = getTraderAuth(ownerId)
    const v = t.verified!
    const { rpID, origin } = rp(req)
    const result = await verifyAuthenticationResponse({
      response: assertion,
      expectedChallenge: ch.value,
      expectedOrigin: origin,
      expectedRPID: rpID,
      credential: { id: v.credentialId, publicKey: Buffer.from(v.publicKey, 'base64url'), counter: v.counter, transports: v.transports as never },
      requireUserVerification: true,
    }).catch((e: Error) => {
      throw new FloorError('The passkey check did not pass: ' + e.message, 401)
    })
    if (!result.verified) throw new FloorError('The passkey check did not pass', 401)
    bumpCounter(ownerId, result.authenticationInfo.newCounter)
    const { sessionId } = openSessionForTrader(ownerId)
    return setSession(sessionId, { ok: true, trader: { name: t.name, tag: t.tag } })
  } catch (error) {
    return errorResponse(error)
  }
}
