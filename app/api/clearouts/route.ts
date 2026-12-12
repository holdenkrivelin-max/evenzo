import { NextResponse } from 'next/server'
import { addClearOut } from '@/lib/store'
import { errorResponse, readJson, requireTraderId } from '@/lib/session'

export async function POST(req: Request) {
  try {
    const traderId = await requireTraderId()
    return NextResponse.json(addClearOut(traderId, await readJson(req)))
  } catch (error) {
    return errorResponse(error)
  }
}
