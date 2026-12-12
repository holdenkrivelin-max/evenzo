import { NextResponse } from 'next/server'
import { addSuggestion, flush, listSuggestions, setSuggestionStatus } from '@/lib/store'
import { currentTraderId, errorResponse, readJson, requireTraderId } from '@/lib/session'
import { FloorError } from '@/lib/store'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const id = await currentTraderId()
    return NextResponse.json(listSuggestions(id), { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    return errorResponse(error)
  }
}

export async function POST(req: Request) {
  try {
    const traderId = await requireTraderId()
    return NextResponse.json(addSuggestion(traderId, await readJson(req)))
  } catch (error) {
    return errorResponse(error)
  }
}

/** Team-only status change (Submitted Today → Building Today → Shipped). Disabled unless EVENZO_ADMIN_KEY is set. */
export async function PATCH(req: Request) {
  try {
    const key = process.env.EVENZO_ADMIN_KEY
    if (!key || req.headers.get('x-admin-key') !== key) throw new FloorError('Not allowed', 403)
    const out = setSuggestionStatus(await readJson(req))
    await flush()
    return NextResponse.json(out)
  } catch (error) {
    return errorResponse(error)
  }
}
