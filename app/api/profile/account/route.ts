import { NextResponse } from 'next/server'
import { updateAccountType } from '@/lib/store'
import { errorResponse, readJson, requireTraderId } from '@/lib/session'

export const dynamic = 'force-dynamic'

// POST { kind, businessName?, businessFocus? } -> switch between Individual and Business / Showroom, or update Business Name & What We Trade.
export async function POST(req: Request) {
  try {
    const traderId = await requireTraderId()
    const body = await readJson(req)
    updateAccountType(traderId, { kind: body.kind, businessName: body.businessName, businessFocus: body.businessFocus })
    return NextResponse.json({ ok: true })
  } catch (error) {
    return errorResponse(error)
  }
}
