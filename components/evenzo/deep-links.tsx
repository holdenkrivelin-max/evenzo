'use client'

import { useEffect, useRef, useState } from 'react'
import { getCategory, getMicro, type CategoryId, type MicroId } from '@/lib/catalog'
import type { FloorPayload } from '@/lib/types'
import { Sheet } from './bits'
import { ShareButton } from './share'
import { useDeepLinkApi } from './trader-items-dropdown'

type Info = { title: string; description: string }

/** What a shared link points at when it is not a live listing any more (e.g. a completed Trade Stamp). */
function SharedInfoSheet({ kind, id, onClose }: { kind: 'stamp' | 'listing' | 'tag'; id: string; onClose: () => void }) {
  const [info, setInfo] = useState<Info | null | 'missing'>(null)
  useEffect(() => {
    let live = true
    fetch('/api/share?kind=' + kind + '&id=' + encodeURIComponent(id))
      .then(async (r): Promise<Info | 'missing'> => (r.ok ? ((await r.json()) as Info) : 'missing'))
      .then((d) => { if (live) setInfo(d) })
      .catch(() => live && setInfo('missing'))
    return () => { live = false }
  }, [kind, id])
  return (
    <Sheet open onClose={onClose} title={kind === 'stamp' ? 'Shared Trade Stamp' : 'Shared listing'}>
      <div data-testid="shared-info" className="flex flex-col gap-3 overflow-y-auto p-4">
        {info === null && <p className="text-sm text-muted-foreground">Opening the shared link…</p>}
        {info === 'missing' && <p className="text-sm text-soft">That shared link is not on the floor any more — it may have already traded.</p>}
        {info && info !== 'missing' && (
          <>
            <p className="text-base font-semibold leading-snug">{info.title}</p>
            <p className="break-words text-sm leading-relaxed text-soft">{info.description}</p>
            <ShareButton kind={kind} id={id} name={kind === 'stamp' ? info.description.replace(/\. 100%.*$/, '') : info.title} label={kind === 'stamp' ? 'Share Trade Stamp' : 'Share Listing'} solid testid="share-shared-info" className="w-full" />
          </>
        )}
        <button type="button" onClick={onClose} className="min-h-11 rounded-lg border border-border px-3 text-sm font-semibold">Browse the floor</button>
      </div>
    </Sheet>
  )
}

/** Opens whatever a shared deep link points at, once the floor has loaded. */
export function DeepLinks({ floor, openSearch }: { floor: FloorPayload | undefined; openSearch: (category: CategoryId | null, micro: MicroId | null) => void }) {
  const api = useDeepLinkApi()
  const done = useRef(false)
  const [info, setInfo] = useState<{ kind: 'stamp' | 'listing' | 'tag'; id: string } | null>(null)
  useEffect(() => {
    if (!floor || !api || done.current) return
    done.current = true
    const q = new URLSearchParams(window.location.search)
    const category = q.get('category')
    const micro = q.get('micro')
    const listing = q.get('listing') ?? q.get('tag')
    const trader = q.get('trader') ?? q.get('business')
    const stamp = q.get('stamp')
    if (listing) {
      if (!api.openItemById(listing)) setInfo({ kind: q.get('tag') ? 'tag' : 'listing', id: listing })
    } else if (trader) api.openTrader(trader)
    else if (stamp) setInfo({ kind: 'stamp', id: stamp })
    else if (category && getCategory(category)) {
      const m = micro && getMicro(micro) ? (micro as MicroId) : null
      openSearch(category as CategoryId, m)
    }
  }, [floor, api, openSearch])
  return info ? <SharedInfoSheet kind={info.kind} id={info.id} onClose={() => setInfo(null)} /> : null
}
