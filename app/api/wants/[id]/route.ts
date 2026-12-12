import { NextResponse } from 'next/server'
import { closeWant } from '@/lib/store'
import { errorResponse, requireTraderId } from '@/lib/session'

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const traderId = await requireTraderId()
    const { id } = await params
    closeWant(traderId, id)
    return NextResponse.json({ ok: true })
  } catch (error) {
    return errorResponse(error)
  }
}
