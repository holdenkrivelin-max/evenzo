import { NextResponse } from 'next/server'
import { actOnDrop } from '@/lib/store'
import { requirePasskey } from '@/lib/passkey'
import { errorResponse, readJson, requireTraderId } from '@/lib/session'

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const traderId = await requireTraderId()
    const { id } = await params
    const body = await readJson(req)
    // Accepting your link is a trade: re-prove it is the verified Tag owner with the device passkey.
    if (body.action === 'accept') await requirePasskey(req, traderId, body.assertion)
    actOnDrop(traderId, id, body)
    return NextResponse.json({ ok: true })
  } catch (error) {
    return errorResponse(error)
  }
}

export const PATCH = POST
