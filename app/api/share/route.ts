import { NextResponse } from 'next/server'
import { publicShareInfo, ready } from '@/lib/store'

export const dynamic = 'force-dynamic'

/** Public-safe preview facts for a shared link: /api/share?kind=listing&id=... */
export async function GET(req: Request) {
  await ready()
  const p = new URL(req.url).searchParams
  const info = publicShareInfo(p.get('kind') ?? '', (p.get('id') ?? '').slice(0, 120), p.get('micro'))
  if (!info) return NextResponse.json({ error: 'That shared link is not on the floor.' }, { status: 404 })
  return NextResponse.json(info, { headers: { 'Cache-Control': 'no-store' } })
}
