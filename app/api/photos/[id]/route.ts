import { getPhoto } from '@/lib/db'
import { photoOwner } from '@/lib/store'
import { currentTraderId } from '@/lib/session'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const viewer = await currentTraderId()
  const meta = photoOwner(id)
  // Listing photos (and Before You Toss It photos once posted on an item) are public: they are the item's proof; selfies, swap and toss photos are for signed-in traders.
  const publicProof = meta?.purpose === 'listing' || (meta?.purpose === 'toss' && meta.used)
  if (!meta || (!publicProof && !viewer)) return new Response('Not found', { status: 404 })
  const buf = await getPhoto(id)
  if (!buf) return new Response('Not found', { status: 404 })
  return new Response(new Uint8Array(buf), { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=86400, immutable' } })
}
