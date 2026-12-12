import { NextResponse } from 'next/server'
import { completeVerification } from '@/lib/store'
import { authenticationOptions, registrationOptions, verifyRegistration } from '@/lib/passkey'
import { errorResponse, readJson, requireTraderId } from '@/lib/session'

export const dynamic = 'force-dynamic'

// GET ?op=register -> passkey registration options; GET ?op=assert -> passkey check options (before accepting a trade)
export async function GET(req: Request) {
  try {
    const traderId = await requireTraderId()
    const op = new URL(req.url).searchParams.get('op')
    const opts = op === 'assert' ? await authenticationOptions(req, traderId) : await registrationOptions(req, traderId)
    return NextResponse.json(opts, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    return errorResponse(error)
  }
}

// POST { attestation, selfieId } -> the Tag is verified: passkey bound to this device + a live in-app selfie
export async function POST(req: Request) {
  try {
    const traderId = await requireTraderId()
    const body = await readJson(req)
    const cred = await verifyRegistration(req, traderId, body.attestation)
    completeVerification(traderId, cred, body.selfieId)
    return NextResponse.json({ ok: true })
  } catch (error) {
    return errorResponse(error)
  }
}
