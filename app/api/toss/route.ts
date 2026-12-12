import { NextResponse } from 'next/server'
import { tossRead } from '@/lib/store'
import { errorResponse, readJson, requireTraderId } from '@/lib/session'

export async function POST(req: Request) {
  try {
    const traderId = await requireTraderId()
    const body = await readJson(req)
    return NextResponse.json(tossRead(traderId, body))
  } catch (error) {
    return errorResponse(error)
  }
}
