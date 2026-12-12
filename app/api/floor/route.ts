import { NextResponse } from 'next/server'
import { getFloor, touch } from '@/lib/store'
import { currentTraderId, errorResponse } from '@/lib/session'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const id = await currentTraderId()
    if (id) touch(id)
    return NextResponse.json(getFloor(id), { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    return errorResponse(error)
  }
}
