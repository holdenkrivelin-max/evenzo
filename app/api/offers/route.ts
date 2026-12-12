import { NextResponse } from 'next/server'
import { createOffer } from '@/lib/store'
import { errorResponse, readJson, requireTraderId } from '@/lib/session'

export async function POST(req: Request) {
  try {
    const traderId = await requireTraderId()
    const body = await readJson(req)
    const id = createOffer(traderId, {
      theirItemId: body.theirItemId,
      myItemId: body.myItemId,
      meetAt: body.meetAt,
      message: body.message,
    })
    return NextResponse.json({ id })
  } catch (error) {
    return errorResponse(error)
  }
}
