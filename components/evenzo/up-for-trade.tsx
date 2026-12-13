'use client'

import { TraderItemsDropdown } from './trader-items-dropdown'
import { useMemo, useState } from 'react'
import { ChevronDown, MessageCircle } from 'lucide-react'
import { getBorough, getNeighborhood, getTraderKind } from '@/lib/catalog'
import { AreaOptions } from './area-options'
import { send, timeAgo } from '@/lib/floor-client'
import { sideOf, tradeRead } from '@/lib/traderead'
import type { FloorPayload, ItemTag } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Field, LiveDot, Sheet, inputClass } from './bits'
import { Avatar, PerkBadge } from './avatar'
import { TradeReadCard } from './trade-read'

const DAY = 86_400_000
const FRAMES = [
  { id: 'day', label: 'Today', ms: DAY, words: 'in the last 24 hours' },
  { id: 'week', label: 'This week', ms: 7 * DAY, words: 'in the last 7 days' },
  { id: 'month', label: 'This month', ms: 30 * DAY, words: 'in the last 30 days' },
] as const
type FrameId = (typeof FRAMES)[number]['id']

/** "Up for a trade?" — who is up for a trade in an area, and the items they are trading today, this week or this month. */
export function UpForTrade({ floor, onMessage, defaultOpen = false }: { floor: FloorPayload; onMessage: (item: ItemTag) => void; defaultOpen?: boolean }) {
  const myHood = floor.me?.neighborhood ?? null
  const [open, setOpen] = useState(defaultOpen)
  const [frame, setFrame] = useState<FrameId>('week')
  const [area, setArea] = useState<string>(myHood ?? 'all')
  const f = FRAMES.find((x) => x.id === frame)!

  const groups = useMemo(() => {
    const cutoff = floor.serverTime - f.ms
    const byOwner = new Map<string, { owner: ItemTag['owner']; items: ItemTag[] }>()
    for (const i of floor.directory) {
      if (i.status !== 'available' || i.inDrop || i.createdAt < cutoff) continue
      if (area.startsWith('b:')) { if (getNeighborhood(i.owner.neighborhood)?.borough !== area.slice(2)) continue }
      else if (area !== 'all' && i.owner.neighborhood !== area) continue
      const g = byOwner.get(i.owner.id) ?? { owner: i.owner, items: [] }
      g.items.push(i)
      byOwner.set(i.owner.id, g)
    }
    return [...byOwner.values()]
      .map((g) => ({ ...g, items: g.items.sort((a, b) => b.createdAt - a.createdAt) }))
      .sort((a, b) => (a.owner.foundingNumber ?? 1e9) - (b.owner.foundingNumber ?? 1e9) || Number(b.owner.online) - Number(a.owner.online) || b.items.length - a.items.length)
  }, [floor.directory, floor.serverTime, f.ms, area])
  const itemCount = groups.reduce((s, g) => s + g.items.length, 0)
  const areaName = area === 'all' ? 'All NYC & Long Island' : area.startsWith('b:') ? 'All ' + (getBorough(area.slice(2))?.name ?? area) : getNeighborhood(area)?.name ?? area

  return (
    <section aria-label="Up for a trade" className="rounded-xl border border-offer/60 bg-offer/10">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="up-for-trade-panel"
        className="flex min-h-16 w-full items-center justify-between gap-3 px-4 text-left"
      >
        <span className="flex min-w-0 flex-col">
          <span className="text-base font-bold text-offer">Up for a trade?</span>
          <span className="truncate text-xs text-foreground/80">
            {groups.length} {groups.length === 1 ? 'trader' : 'traders'} · {itemCount} {itemCount === 1 ? 'item' : 'items'} · {areaName} · {f.label.toLowerCase()}
          </span>
        </span>
        <ChevronDown className={cn('size-5 shrink-0 text-offer transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </button>
      {open && (
        <div id="up-for-trade-panel" className="flex flex-col gap-3 border-t border-offer/30 p-4">
          <div role="tablist" aria-label="Timeframe" className="grid grid-cols-3 rounded-lg bg-secondary p-1">
            {FRAMES.map((x) => (
              <button
                key={x.id}
                role="tab"
                type="button"
                aria-selected={frame === x.id}
                onClick={() => setFrame(x.id)}
                className={cn('min-h-11 rounded-md px-1 text-sm font-medium', frame === x.id ? 'bg-offer text-offer-foreground' : 'text-muted-foreground')}
              >
                {x.label}
              </button>
            ))}
          </div>
          <Field label="Area">
            <select aria-label="Area" value={area} onChange={(e) => setArea(e.target.value)} className={inputClass}>
              {myHood && <option value={myHood}>My area · {getNeighborhood(myHood)?.name}</option>}
              <option value="all">All NYC & Long Island</option>
              <AreaOptions exclude={myHood} wholeBoroughs />
            </select>
          </Field>
          {groups.length === 0 ? (
            <p data-testid="up-empty" className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm leading-relaxed text-muted-foreground">
              Nobody in {areaName} has put an item up {f.words} yet. Try a longer window or All NYC & Long Island — this list only ever shows real traders and real items.
            </p>
          ) : (
            <ul className="flex flex-col gap-3" data-testid="up-list">
              {groups.map((g) => (
                <li key={g.owner.id} className="flex min-w-0 flex-col gap-2 rounded-lg bg-card p-3">
                  <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
                    <Avatar trader={g.owner} size={28} />
                    <LiveDot on={g.owner.online} />
                    <span className="truncate font-semibold">{g.owner.name}</span>
                    <PerkBadge tier={g.owner.consistencyTier} />
                    <TraderItemsDropdown trader={g.owner} />
                    <span className="truncate text-xs text-muted-foreground">
                      {getTraderKind(g.owner.kind)?.name} · {getNeighborhood(g.owner.neighborhood)?.name}
                    </span>
                  </div>
                  <ul className="flex flex-col gap-2">
                    {g.items.map((i) => (
                      <li key={i.id} className="flex min-w-0 items-center gap-2 rounded-lg bg-surface p-2">
                        <span className="min-w-0 flex-1 break-words text-sm">
                          <span className="font-medium">{i.title}</span>
                          <span className="block text-xs text-muted-foreground">
                            ref <span className="font-mono text-value">{i.valueRef}</span> · up {timeAgo(i.createdAt, floor.serverTime)}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => onMessage(i)}
                          disabled={!g.owner.tagVerified}
                          aria-label={'Message to trade for ' + i.title}
                          className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg bg-offer px-3 text-xs font-semibold text-offer-foreground disabled:opacity-40"
                        >
                          <MessageCircle className="size-4" aria-hidden="true" /> Message to trade
                        </button>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}

/** Offer / Message-to-trade sheet: pick your item, see Beck & Becka's read live, pick a meet time, add a note, send. */
export function TradeSheet({
  floor,
  target,
  onClose,
  onSent,
}: {
  floor: FloorPayload
  target: ItemTag | null
  onClose: () => void
  onSent: (text: string) => void
}) {
  const [theirId, setTheirId] = useState<string | null>(null)
  const [pickedMine, setPickedMine] = useState<string | null>(null)
  const [meet, setMeet] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastTarget, setLastTarget] = useState<string | null>(null)
  if ((target?.id ?? null) !== lastTarget) {
    setLastTarget(target?.id ?? null)
    setTheirId(target?.id ?? null)
    setPickedMine(null)
    setMeet('')
    setMessage('')
    setError(null)
  }
  const mine = floor.myItems.filter((i) => i.status === 'available' && !i.inDrop)
  const theirs = floor.directory.find((i) => i.id === theirId) ?? (target && target.id === theirId ? target : null)
  const auto = theirs ? [...mine].sort((a, b) => Math.abs(a.valueRef - theirs.valueRef) - Math.abs(b.valueRef - theirs.valueRef))[0] : mine[0]
  const myItem = mine.find((i) => i.id === pickedMine) ?? auto ?? null
  const read = useMemo(
    () =>
      myItem && theirs
        ? tradeRead({ give: sideOf(myItem), get: sideOf(theirs), bands: floor.valueRead.bands, baselines: floor.valueRead.baselines, mine, floor: floor.directory, timing: floor.valueRead.timing, choices: floor.valueRead.choices, queue: floor.queue })
        : null,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [myItem?.id, theirs?.id, floor.valueRead, floor.directory, floor.myItems],
  )
  const me = floor.me

  async function submit() {
    if (!theirs || !myItem) return
    setBusy(true)
    setError(null)
    try {
      await send('/api/offers', 'POST', {
        theirItemId: theirs.id,
        myItemId: myItem.id,
        meetAt: meet ? new Date(meet).toISOString() : undefined,
        message: message.trim() || undefined,
      })
      onSent('Offer sent to ' + theirs.owner.name + (message.trim() ? ' with your message.' : '.') + ' Find the thread on Offers.')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not send')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Sheet open={!!target} onClose={onClose} title="Message to trade">
      {theirs && (
        <div className="flex min-w-0 flex-col gap-4">
          <div className="min-w-0 rounded-lg bg-live/10 p-3">
            <p className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-live"><Avatar trader={theirs.owner} size={20} /> You get · {theirs.owner.name} <TraderItemsDropdown trader={theirs.owner} /></p>
            <p className="break-words text-sm font-semibold">{theirs.title}</p>
            <p className="font-mono text-xs text-value">ref {theirs.valueRef}</p>
          </div>
          {mine.length === 0 ? (
            <p role="status" className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">Put an item up with the Plus first — that is what you trade with.</p>
          ) : (
            <>
              <Field label="Your item to offer">
                <select aria-label="Your item to offer" value={myItem?.id ?? ''} onChange={(e) => setPickedMine(e.target.value)} className={inputClass}>
                  {mine.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.title} · ref {i.valueRef}
                    </option>
                  ))}
                </select>
              </Field>
              {read && (
                <TradeReadCard
                  read={read}
                  onPickMine={(id) => setPickedMine(id)}
                  onPickFloor={(item) => setTheirId(item.id)}
                  pickFloorLabel="Ask for this instead"
                  canPickFloor={(i) => i.owner.tagVerified && i.owner.id !== me?.id}
                  busy={busy}
                />
              )}
              <Field label="Proposed meet time" hint="Leave blank and Beck proposes the next open slot (10 AM – 8 PM ET).">
                <input type="datetime-local" name="meet" value={meet} onChange={(e) => setMeet(e.target.value)} className={cn(inputClass, 'min-w-0 appearance-none')} />
              </Field>
              <Field label="Message (optional)">
                <textarea
                  name="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={300}
                  rows={3}
                  placeholder="Hi — I can bring it by tomorrow evening."
                  className={cn(inputClass, 'h-auto min-h-24 py-3')}
                />
              </Field>
            </>
          )}
          {error && <p role="alert" className="break-words text-sm text-destructive">{error}</p>}
          <button
            type="button"
            disabled={busy || !myItem || !me?.tagVerified}
            onClick={submit}
            className="min-h-12 rounded-lg bg-offer font-semibold text-offer-foreground disabled:opacity-50"
          >
            {busy ? 'Sending…' : me?.tagVerified ? 'Send offer & message' : 'Verify your Tag to send'}
          </button>
        </div>
      )}
    </Sheet>
  )
}
