import { NextResponse } from 'next/server'
import { toggleSuggestionVote } from '@/lib/store'
import { errorResponse, readJson, requireTraderId } from '@/lib/session'

export const dynamic = 'force-dynamic'

/** Upvote / un-upvote: one vote per trader id. */
export async function POST(req: Request) {
  try {
    const traderId = await requireTraderId()
    return NextResponse.json(toggleSuggestionVote(traderId, await readJson(req)))
  } catch (error) {
    return errorResponse(error)
  }
}
