import { NextResponse } from 'next/server'
import { handoffAction } from '@/lib/store'
import { errorResponse, readJson, requireTraderId } from '@/lib/session'

/** Safe Trade Spot handoff steps: pick_spot, check_in, safety_alert, resume. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const traderId = await requireTraderId()
    const { id } = await params
    const body = await readJson(req)
    handoffAction(traderId, id, { action: body.action, spotId: body.spotId, customName: body.customName, meetAt: body.meetAt, note: body.note })
    return NextResponse.json({ ok: true })
  } catch (error) {
    return errorResponse(error)
  }
}
