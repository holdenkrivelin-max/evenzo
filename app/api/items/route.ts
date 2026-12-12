import { NextResponse } from 'next/server'
import { addItem, getFloor, previewPlacement } from '@/lib/store'
import { currentTraderId, errorResponse, readJson, requireTraderId } from '@/lib/session'

export async function GET(req: Request) {
  try {
    const title = new URL(req.url).searchParams.get('title') ?? ''
    const traderId = await currentTraderId()
    const kind = traderId ? getFloor(traderId).me?.kind : undefined
    return NextResponse.json({ placement: title.trim() ? previewPlacement(title.slice(0, 60), kind) : null })
  } catch (error) {
    return errorResponse(error)
  }
}

export async function POST(req: Request) {
  try {
    const traderId = await requireTraderId()
    const body = await readJson(req)
    const placed = addItem(traderId, {
      title: body.title,
      category: body.category,
      condition: body.condition,
      valueRef: body.valueRef,
      acquiredFrom: body.acquiredFrom,
      store: body.store,
      story: body.story,
      brand: body.brand,
      size: body.size,
      weight: body.weight,
      fitNotes: body.fitNotes,
      photoId: body.photoId,
    })
    return NextResponse.json(placed)
  } catch (error) {
    return errorResponse(error)
  }
}
