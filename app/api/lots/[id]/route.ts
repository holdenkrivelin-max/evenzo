import { NextResponse } from 'next/server'
import { actOnLot } from '@/lib/store'
import { requirePasskey } from '@/lib/passkey'
import { errorResponse, readJson, requireTraderId } from '@/lib/session'

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const traderId = await requireTraderId()
    const { id } = await params
    const body = await readJson(req)
    if (body.action === 'accept') await requirePasskey(req, traderId, body.assertion)
    actOnLot(traderId, id, { action: body.action, photoId: body.photoId })
    return NextResponse.json({ ok: true })
  } catch (error) {
    return errorResponse(error)
  }
}
