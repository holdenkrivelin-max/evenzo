import { NextResponse } from 'next/server'
import { castVote, readVotes } from '@/lib/store'
import { currentTraderId, errorResponse, readJson, requireTraderId } from '@/lib/session'

// Community "Would you trade?" votes on an item-to-item matchup. Real votes from verified traders only.
export async function GET(req: Request) {
  try {
    const traderId = await currentTraderId()
    const p = new URL(req.url).searchParams
    return NextResponse.json({ tally: readVotes(traderId, p.get('a'), p.get('b')) })
  } catch (error) {
    return errorResponse(error)
  }
}

export async function POST(req: Request) {
  try {
    const traderId = await requireTraderId()
    const body = await readJson(req)
    return NextResponse.json({ tally: castVote(traderId, body) })
  } catch (error) {
    return errorResponse(error)
  }
}
