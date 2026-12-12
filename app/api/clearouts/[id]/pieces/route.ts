import { NextResponse } from 'next/server'
import { addClearOutPiece } from '@/lib/store'
import { errorResponse, readJson, requireTraderId } from '@/lib/session'

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const traderId = await requireTraderId()
    const { id } = await params
    return NextResponse.json(addClearOutPiece(traderId, id, await readJson(req)))
  } catch (error) {
    return errorResponse(error)
  }
}
