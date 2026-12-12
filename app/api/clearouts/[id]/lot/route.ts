import { NextResponse } from 'next/server'
import { createLot, previewLot } from '@/lib/store'
import { errorResponse, readJson, requireTraderId } from '@/lib/session'

export const dynamic = 'force-dynamic'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const traderId = await requireTraderId()
    const { id } = await params
    return NextResponse.json(previewLot(traderId, id), { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    return errorResponse(error)
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const traderId = await requireTraderId()
    const { id } = await params
    return NextResponse.json(createLot(traderId, id, await readJson(req)))
  } catch (error) {
    return errorResponse(error)
  }
}
