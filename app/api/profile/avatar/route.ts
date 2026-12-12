import { NextResponse } from 'next/server'
import { setAvatar } from '@/lib/store'
import { errorResponse, readJson, requireTraderId } from '@/lib/session'

export const dynamic = 'force-dynamic'

// POST { photoId } -> a fresh in-app camera photo (purpose "avatar") becomes the profile avatar;
// POST { useDigitalId: true } -> back to the verified Digital ID selfie.
export async function POST(req: Request) {
  try {
    const traderId = await requireTraderId()
    const body = await readJson(req)
    setAvatar(traderId, body)
    return NextResponse.json({ ok: true })
  } catch (error) {
    return errorResponse(error)
  }
}
