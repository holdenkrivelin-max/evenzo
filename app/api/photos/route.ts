import { NextResponse } from 'next/server'
import { putPhoto } from '@/lib/db'
import { LISTING_PHOTO_MESSAGE, consumeNonce, issueNonce, processPhoto, type PhotoPurpose } from '@/lib/photos'
import { FloorError, recordPhoto } from '@/lib/store'
import { errorResponse, readJson, requireTraderId } from '@/lib/session'

export const dynamic = 'force-dynamic'
const PURPOSES: PhotoPurpose[] = ['listing', 'swap', 'selfie', 'toss', 'avatar']
const purposeOf = (v: unknown) => {
  if (!PURPOSES.includes(v as PhotoPurpose)) throw new FloorError('Unknown photo type')
  return v as PhotoPurpose
}

// GET ?purpose= -> a capture nonce, issued when the in-app camera opens (single use, 3 minutes)
export async function GET(req: Request) {
  try {
    const traderId = await requireTraderId()
    const purpose = purposeOf(new URL(req.url).searchParams.get('purpose'))
    return NextResponse.json({ nonce: issueNonce(traderId, purpose) }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    return errorResponse(error)
  }
}

// POST { purpose, nonce, data } -> stores the fresh photo with its fingerprint
export async function POST(req: Request) {
  try {
    const traderId = await requireTraderId()
    const body = await readJson(req)
    const purpose = purposeOf(body.purpose)
    const isListing = purpose === 'listing' || purpose === 'toss'
    // Listing / toss photos can be taken live OR uploaded from the device; swap, selfie and avatar photos stay camera-only.
    if (!consumeNonce(body.nonce, traderId, purpose)) throw new FloorError('Photos have to be taken live with the in-app camera — open the camera and shoot again')
    const photo = await processPhoto(body.data, isListing).catch((e: Error) => {
      throw new FloorError(e.message)
    })
    await putPhoto(photo.id, photo.jpeg)
    recordPhoto(traderId, photo.id, purpose, photo.fp)
    return NextResponse.json({ id: photo.id })
  } catch (error) {
    return errorResponse(error)
  }
}
