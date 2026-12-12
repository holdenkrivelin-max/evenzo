import { NextResponse } from 'next/server'
import { actOnOffer } from '@/lib/store'
import { requirePasskey } from '@/lib/passkey'
import { errorResponse, readJson, requireTraderId } from '@/lib/session'

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const traderId = await requireTraderId()
    const { id } = await params
    const body = await readJson(req)
    // Accepting a trade re-proves identity with the Tag's passkey (Face ID / fingerprint / PIN on the verified device).
    if (body.action === 'accept') await requirePasskey(req, traderId, body.assertion)
    actOnOffer(traderId, id, {
      action: body.action,
      shift: body.shift,
      meetAt: body.meetAt,
      message: body.message,
      side: body.side,
      itemId: body.itemId,
      photoId: body.photoId,
      override: body.override,
    })
    return NextResponse.json({ ok: true })
  } catch (error) {
    return errorResponse(error)
  }
}

export const PATCH = POST
