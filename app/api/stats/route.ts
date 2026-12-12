import { NextResponse } from 'next/server'
import { getPlatformCounts } from '@/lib/store'
import { errorResponse } from '@/lib/session'

export const dynamic = 'force-dynamic'

/** Read-only real platform counts (trades & traders by day / week / month / all time). No writes, no session needed. */
export async function GET() {
  try {
    return NextResponse.json(getPlatformCounts(), { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    return errorResponse(error)
  }
}
