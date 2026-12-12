import { NextResponse } from 'next/server'
import { getPulse } from '@/lib/store'
import { currentTraderId, errorResponse } from '@/lib/session'

export const dynamic = 'force-dynamic'

/** Evenzo Live Pulse: the real, newest-first activity stream. Read-only; anyone can watch, My Area needs a signed-in trader. */
export async function GET() {
  try {
    const id = await currentTraderId()
    return NextResponse.json(getPulse(id), { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    return errorResponse(error)
  }
}
