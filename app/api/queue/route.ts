import { NextResponse } from 'next/server'
import { actOnQueue, joinQueue, readQueue } from '@/lib/store'
import { currentTraderId, errorResponse, readJson, requireTraderId } from '@/lib/session'

// Evenzo Digital Queue: numbered, timed turns for high-demand items and Drop handoffs. Verified traders only for every action.
export async function GET() {
  try {
    const traderId = await currentTraderId()
    return NextResponse.json(readQueue(traderId))
  } catch (error) {
    return errorResponse(error)
  }
}

export async function POST(req: Request) {
  try {
    const traderId = await requireTraderId()
    const body = await readJson(req)
    const action = typeof body.action === 'string' ? body.action : ''
    if (action === 'join') return NextResponse.json(joinQueue(traderId, body))
    return NextResponse.json(actOnQueue(traderId, action, body))
  } catch (error) {
    return errorResponse(error)
  }
}
