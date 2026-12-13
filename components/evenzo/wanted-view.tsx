'use client'

import { TraderItemsDropdown } from './trader-items-dropdown'
import { useDeferredValue, useState } from 'react'
import useSWR from 'swr'
import { getCategory, getMicro, getNeighborhood, type CategoryId, type MicroId } from '@/lib/catalog'
import { send, timeAgo } from '@/lib/floor-client'
import type { FloorPayload, ItemTag, WantView } from '@/lib/types'
import { Field, SectionTitle, inputClass } from './bits'
import { Avatar, PerkBadge } from './avatar'
import { Empty } from './floor-view'
import { AreaOptions } from './area-options'

type Placement = { category: CategoryId; micro: MicroId; matched: boolean } | null
const previewFetcher = async (url: string) => {
  const res = await fetch(url)
  if (!res.ok) return null
  return ((await res.json()) as { placement: Placement }).placement
}

export function WantedView({
  floor,
  onChange,
  onOffer,
  onNeedJoin,
  onNeedVerify,
  busyId,
}: {
  floor: FloorPayload
  onChange: () => void
  onOffer: (item: ItemTag, wantId?: string) => void
  onNeedJoin: () => void
  onNeedVerify: () => void
  busyId: string | null
}) {
  const [title, setTitle] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const deferred = useDeferredValue(title.trim())
  const { data: placement } = useSWR(deferred.length > 1 ? `/api/items?title=${encodeURIComponent(deferred)}` : null, previewFetcher)
  const me = floor.me
  const canOffer = floor.myItems.some((i) => i.status === 'available')

  async function post(form: HTMLFormElement) {
    setError(null)
    setNotice(null)
    setPending(true)
    try {
      const data = Object.fromEntries(new FormData(form))
      const r = await send<{ matches: number }>('/api/wants', 'POST', data)
      form.reset()
      setTitle('')
      setNotice(r.matches ? `On the board. Beck already sees ${r.matches} match${r.matches === 1 ? '' : 'es'} on the floor.` : 'On the board. Beck watches for a match and gives you the first read the moment one is posted.')
      onChange()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not post')
    } finally {
      setPending(false)
    }
  }

  async function close(id: string) {
    try {
      await send(`/api/wants/${id}`, 'DELETE')
      onChange()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not close')
    }
  }

  const others = floor.wants.filter((w) => !w.mine)

  return (
    <div className="flex flex-col gap-6 py-4">
      <section className="flex flex-col gap-2 px-4">
        <h2 className="text-xl font-bold">The Wanted Board</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Post what you are looking for. It is a standing order with Beck: the moment a matching item is posted, you get the first read and a one-tap offer before it circulates.
        </p>
      </section>

      {!me ? (
        <div className="px-4">
          <button type="button" onClick={onNeedJoin} className="min-h-12 w-full rounded-lg bg-live font-semibold text-live-foreground">Get my Tag to post a want</button>
        </div>
      ) : !me.tagVerified ? (
        <div className="px-4">
          <button type="button" onClick={onNeedVerify} className="min-h-12 w-full rounded-lg bg-live font-semibold text-live-foreground">Verify my Tag to post a want</button>
        </div>
      ) : (
        <form
          className="mx-4 flex flex-col gap-3 rounded-xl border border-offer/30 bg-card p-4"
          onSubmit={(e) => {
            e.preventDefault()
            void post(e.currentTarget)
          }}
        >
          <Field label="What are you looking for?">
            <input name="title" required maxLength={60} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Brass desk lamp" className={inputClass} />
          </Field>
          <p className="-mt-1 text-sm" aria-live="polite">
            {placement ? (
              <span className={placement.matched ? 'text-live' : 'text-muted-foreground'}>
                Beck: {getCategory(placement.category)?.name} › {getMicro(placement.micro)?.name}
              </span>
            ) : (
              <span className="text-muted-foreground">Beck places it into its category and micro category.</span>
            )}
          </p>
          <Field label="Neighborhood">
            <select name="neighborhood" defaultValue={me.neighborhood} className={inputClass}>
              <AreaOptions />
            </select>
          </Field>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          {notice && <p role="status" className="text-sm text-live">{notice}</p>}
          <button type="submit" disabled={pending} className="min-h-12 rounded-lg bg-offer font-semibold text-offer-foreground disabled:opacity-50">
            {pending ? 'Posting…' : 'Post to the Wanted Board'}
          </button>
        </form>
      )}

      {me && floor.myWants.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionTitle>Your wants · {floor.myWants.length}</SectionTitle>
          <ul className="flex flex-col gap-3 px-4">
            {floor.myWants.map((w) => (
              <li key={w.id}>
                <WantCard w={w} now={floor.serverTime}>
                  {w.matches.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Beck is watching. No match on the floor yet.</p>
                  ) : (
                    <ul className="flex flex-col gap-2">
                      {w.matches.map(({ item, offered }) => (
                        <li key={item.id} className="flex items-center gap-3 rounded-lg bg-live/10 p-2">
                          {item.photoId && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={`/api/photos/${item.photoId}`} alt="" className="size-14 shrink-0 rounded-md object-cover" />
                          )}
                          <div className="flex min-w-0 flex-1 flex-col">
                            <span className="truncate text-sm font-medium">{item.title}</span>
                            <span className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"><Avatar trader={item.owner} size={20} /><span className="truncate">{item.owner.name} · {getNeighborhood(item.owner.neighborhood)?.name}</span><PerkBadge tier={item.owner.consistencyTier} /><TraderItemsDropdown trader={item.owner} /></span>
                          </div>
                          {offered ? (
                            <span className="text-xs text-live">Offer sent</span>
                          ) : (
                            <button type="button" disabled={busyId === item.id || !canOffer} onClick={() => onOffer(item, w.id)} className="min-h-11 shrink-0 rounded-lg bg-offer px-3 text-sm font-semibold text-offer-foreground disabled:opacity-50">
                              {canOffer ? 'Offer — see the value read' : 'Put an item up first'}
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                  <button type="button" onClick={() => close(w.id)} className="self-start text-xs text-muted-foreground underline">Found it — close this want</button>
                </WantCard>
              </li>
            ))}
          </ul>
        </section>
      )}

      {floor.wantedFromMe.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionTitle>Wanted from you</SectionTitle>
          <ul className="flex flex-col gap-2 px-4">
            {floor.wantedFromMe.map(({ item, wants }) => (
              <li key={item.id} className="rounded-lg border border-value/30 bg-value/5 p-3 text-sm">
                <span className="font-medium">{item.title}</span> is wanted by{' '}
                {wants.map((w, i) => (
                  <span key={w.id}>{i > 0 && ', '}<Avatar trader={w.trader} size={18} className="mr-1 align-middle" /><span className="text-value">{w.trader.name}</span> <TraderItemsDropdown trader={w.trader} /> ({getNeighborhood(w.neighborhood)?.name})</span>
                ))}
                . — before you think of tossing it. They get the first read on it and can send you a one-tap offer.
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <SectionTitle>Wanted on the floor · {others.length}</SectionTitle>
        {others.length === 0 ? (
          <Empty>Nobody else has posted a want yet. The board shows real demand from real traders only.</Empty>
        ) : (
          <ul className="flex flex-col gap-3 px-4">
            {others.map((w) => (
              <li key={w.id}>
                <WantCard w={w} now={floor.serverTime} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

function WantCard({ w, now, children }: { w: WantView; now: number; children?: React.ReactNode }) {
  return (
    <article className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-xs text-muted-foreground">{getCategory(w.category)?.name} › {getMicro(w.micro)?.name}</p>
          <h3 className="text-pretty text-base font-semibold">Looking for: {w.title}</h3>
        </div>
        {w.priority && <span data-testid="priority-alert" className="shrink-0 rounded-full border border-live/60 bg-live/10 px-2 py-1 text-xs font-medium text-live">Priority alert · matches your piece</span>}
        {w.mine && w.matches.some((m) => !m.offered) && (
          <span className="shrink-0 rounded-full bg-live/15 px-2 py-1 text-xs font-medium text-live">{w.firstLook ? 'First read' : 'Match'}</span>
        )}
      </div>
      <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        <Avatar trader={w.trader} size={24} />
        <span className="font-medium text-foreground">{w.trader.name}</span> <PerkBadge tier={w.trader.consistencyTier} /> <TraderItemsDropdown trader={w.trader} /> · {w.trader.tagVerified ? 'verified' : 'unverified'} · {getNeighborhood(w.neighborhood)?.name}
        {w.distanceMi > 0 && ` · ${w.distanceMi} mi`}
        {' · '}{timeAgo(w.createdAt, now)}
      </p>
      {children}
    </article>
  )
}
