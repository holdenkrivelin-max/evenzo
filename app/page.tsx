import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { AppShell } from '@/components/evenzo/app-shell'
import { publicShareInfo, ready } from '@/lib/store'

type Params = Promise<Record<string, string | string[] | undefined>>
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''

/** Shared deep links (?listing / ?tag / ?category / ?micro / ?trader / ?business / ?stamp) unfurl with their own Open Graph + X Card tags. */
export async function generateMetadata({ searchParams }: { searchParams: Params }): Promise<Metadata> {
  const q = await searchParams
  const picks: [string, string][] = (['listing', 'tag', 'stamp', 'business', 'trader', 'category'] as const)
    .map((k) => [k, first(q[k]).slice(0, 120)] as [string, string])
    .filter(([, v]) => v)
  const [kind, id] = picks[0] ?? ['', '']
  if (!kind) return {}
  await ready()
  const micro = first(q.micro).slice(0, 80)
  const info = publicShareInfo(kind === 'category' && micro ? 'micro' : kind, id, micro)
  if (!info) return {}
  const h = await headers()
  const host = h.get('x-forwarded-host') ?? h.get('host')
  const origin = host ? (h.get('x-forwarded-proto') ?? 'https') + '://' + host : (process.env.SITE_URL || 'https://evenzo.onrender.com')
  const sp = new URLSearchParams()
  sp.set(kind, id)
  if (kind === 'category' && micro) sp.set('micro', micro)
  const url = origin + '/?' + sp.toString()
  const image = origin + '/og.png'
  return {
    title: info.title,
    description: info.description,
    alternates: { canonical: url },
    openGraph: { title: info.title, description: info.description, url, type: 'website', siteName: 'Evenzo', images: [image] },
    twitter: { card: 'summary_large_image', title: info.title, description: info.description, images: [image] },
  }
}

export default function Page() {
  return <AppShell />
}
