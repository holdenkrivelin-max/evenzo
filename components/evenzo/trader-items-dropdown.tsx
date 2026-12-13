'use client'

import { FoundingBadge } from './founding-badge'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { BadgeCheck, ChevronDown, MessageCircle, X } from 'lucide-react'
import { getCategory, getNeighborhood } from '@/lib/catalog'
import type { FloorPayload, ItemTag, TraderSummary } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Sheet } from './bits'
import { Avatar } from './avatar'
import { ItemTagCard } from './item-tag'
import { BusinessBadge, isBusinessTrader } from './business-badge'
import { ShareButton } from './share'
import { businessShareLabel } from '@/lib/share'

const DAY = 86_400_000
const FRAMES = [
  { id: 'day', label: 'Today', ms: DAY, empty: 'No items posted today — check This week or All.' },
  { id: 'week', label: 'This week', ms: 7 * DAY, empty: 'No items posted this week — check This month or All.' },
  { id: 'month', label: 'This month', ms: 30 * DAY, empty: 'No items posted this month — check All.' },
  { id: 'all', label: 'All', ms: Infinity, empty: 'Nothing is up for trade from this trader right now.' },
] as const
type FrameId = (typeof FRAMES)[number]['id']

/** Whoever is shown: a full trader summary, or just an id + name (e.g. a Live Floor feed actor). */
export type TraderRef = { id: string; name: string } & Partial<Omit<TraderSummary, 'id' | 'name'>> & { neighborhood?: string }

interface Ctx {
  byOwner: Map<string, ItemTag[]>
  owners: Map<string, TraderSummary>
  now: number
  meId: string | null
  onMessage: (item: ItemTag) => void
  onView: (item: ItemTag) => void
}
interface DeepApi {
  /** Opens a listing's full tag if it is on the floor; false when it is not. */
  openItemById: (id: string) => boolean
  openTrader: (id: string, fallbackName?: string) => void
}
const DeepContext = createContext<DeepApi | null>(null)
export const useDeepLinkApi = () => useContext(DeepContext)
const TraderItemsContext = createContext<Ctx | null>(null)

/** Every active item on the live floor (plus the viewer's own), grouped by owner — shared by every dropdown in the app. */
export function TraderItemsProvider({ floor, onMessage, children }: { floor: FloorPayload | undefined; onMessage: (item: ItemTag) => void; children: ReactNode }) {
  const [detail, setDetail] = useState<ItemTag | null>(null)
  const [traderView, setTraderView] = useState<{ id: string; name?: string } | null>(null)
  const { byOwner, owners } = useMemo(() => {
    const seen = new Set<string>()
    const byOwner = new Map<string, ItemTag[]>()
    const owners = new Map<string, TraderSummary>()
    for (const i of [...(floor?.directory ?? []), ...(floor?.myItems ?? [])]) {
      if (seen.has(i.id) || i.status !== 'available' || i.inDrop) continue
      seen.add(i.id)
      const list = byOwner.get(i.owner.id) ?? []
      list.push(i)
      byOwner.set(i.owner.id, list)
      owners.set(i.owner.id, i.owner)
    }
    for (const t of floor?.online ?? []) owners.set(t.trader.id, t.trader)
    if (floor?.me) owners.set(floor.me.id, floor.me)
    for (const list of byOwner.values()) list.sort((a, b) => b.createdAt - a.createdAt)
    return { byOwner, owners }
  }, [floor?.directory, floor?.myItems, floor?.online, floor?.me])
  const closeDetail = useCallback(() => setDetail(null), [])
  const value = useMemo<Ctx>(
    () => ({
      byOwner,
      owners,
      now: floor?.serverTime ?? 0,
      meId: floor?.me?.id ?? null,
      onMessage: (item) => { setDetail(null); onMessage(item) },
      onView: setDetail,
    }),
    [byOwner, owners, floor?.serverTime, floor?.me?.id, onMessage],
  )
  const allItems = useMemo(() => [...(floor?.directory ?? []), ...(floor?.myItems ?? [])], [floor?.directory, floor?.myItems])
  const deep = useMemo<DeepApi>(
    () => ({
      openItemById: (id) => {
        const hit = allItems.find((i) => i.id === id && !i.inDrop)
        if (hit) setDetail(hit)
        return !!hit
      },
      openTrader: (id, name) => setTraderView({ id, name }),
    }),
    [allItems],
  )
  const closeTrader = useCallback(() => setTraderView(null), [])
  const live = detail ? [...byOwner.values()].flat().find((i) => i.id === detail.id) ?? detail : null
  return (
    <TraderItemsContext.Provider value={value}>
     <DeepContext.Provider value={deep}>
      {children}
      {traderView && createPortal(<Panel ctx={value} trader={{ id: traderView.id, name: owners.get(traderView.id)?.name ?? traderView.name ?? 'Trader' }} items={byOwner.get(traderView.id) ?? []} onClose={closeTrader} />, document.body)}
      <Sheet open={!!live} onClose={closeDetail} title={live ? live.title : 'Item'}>
        {live && (
          <div data-testid="item-detail">
            <ItemTagCard item={live} onOffer={floor?.me?.id === live.owner.id ? undefined : value.onMessage} canOffer />
          </div>
        )}
      </Sheet>
     </DeepContext.Provider>
    </TraderItemsContext.Provider>
  )
}

function ago(at: number, now: number) {
  const d = Math.floor(Math.max(0, now - at) / DAY)
  return d < 1 ? 'Today' : d + 'd ago'
}

/** Compact pill next to a trader: their active trade items, with a Today / This week / This month / All panel and one-tap View + Message. */
export function TraderItemsDropdown({ trader, className }: { trader: TraderRef; className?: string }) {
  const ctx = useContext(TraderItemsContext)
  const [open, setOpen] = useState(false)
  if (!ctx) return null
  const items = ctx.byOwner.get(trader.id) ?? []
  const n = items.length
  const known = ctx.owners.get(trader.id)
  const badgeSrc = { accountType: trader.accountType ?? known?.accountType, kind: trader.kind ?? known?.kind }
  const foundingNum = trader.foundingNumber ?? known?.foundingNumber ?? null
  return (
    <>
      <FoundingBadge num={foundingNum} />
      <BusinessBadge trader={badgeSrc} />
      <button
        type="button"
        data-testid="trader-items-trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={(n ? n + (n === 1 ? ' item' : ' items') : 'Items') + ' ' + trader.name + ' is trading — open list'}
        onClick={(e) => { e.stopPropagation(); e.preventDefault(); setOpen(true) }}
        className={cn('inline-flex min-h-11 shrink-0 items-center gap-1 whitespace-nowrap rounded-full normal-case tracking-normal border border-live/70 bg-live/15 px-3 text-sm font-semibold text-live align-middle', className)}
      >
        {n ? n + (n === 1 ? ' item' : ' items') : 'Items'}
        <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </button>
      {open && createPortal(<Panel ctx={ctx} trader={trader} items={items} onClose={() => setOpen(false)} />, document.body)}
    </>
  )
}

function Panel({ ctx, trader, items, onClose }: { ctx: Ctx; trader: TraderRef; items: ItemTag[]; onClose: () => void }) {
  const t: TraderRef = { ...trader, ...(ctx.owners.get(trader.id) ?? {}) }
  const counts = useMemo(() => {
    const c = {} as Record<FrameId, number>
    for (const f of FRAMES) c[f.id] = items.filter((i) => ctx.now - i.createdAt <= f.ms).length
    return c
  }, [items, ctx.now])
  const [frame, setFrame] = useState<FrameId>(counts.day > 0 ? 'day' : counts.week > 0 ? 'week' : 'all')
  const f = FRAMES.find((x) => x.id === frame)!
  const shown = items.filter((i) => ctx.now - i.createdAt <= f.ms)
  const mine = ctx.meId === t.id
  const [notice, setNotice] = useState<string | null>(null)
  const unverified = t.tagVerified === false
  const message = (i: ItemTag) => {
    if (unverified) return setNotice(t.name + ' has not verified their Digital ID Tag yet, so they cannot take trade messages until they do.')
    act(ctx.onMessage, i)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || document.querySelector('[data-testid=share-sheet]')) return
      e.preventDefault()
      e.stopPropagation()
      onClose()
    }
    window.addEventListener('keydown', onKey, true)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey, true)
      document.body.style.overflow = prev
    }
  }, [onClose])

  const act = (fn: (i: ItemTag) => void, i: ItemTag) => { onClose(); fn(i) }
  const avatarTrader = { id: t.id, name: t.name, avatarUrl: t.avatarUrl ?? null, idVerified: !!t.idVerified, monogram: t.monogram ?? (t.name.trim()[0] ?? '?').toUpperCase() }
  const hood = t.neighborhood ? getNeighborhood(t.neighborhood as never)?.name : null

  return (
    <div
      className="fixed inset-0 z-[70] flex overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={t.name + ' — items up for trade'}
      data-testid="trader-items-panel"
      onClick={(e) => e.stopPropagation()}
    >
      <button type="button" aria-label="Close items list" className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative mx-auto mt-auto flex max-h-[88dvh] w-full max-w-lg animate-in flex-col overflow-hidden rounded-t-2xl border border-border bg-card text-card-foreground shadow-2xl slide-in-from-bottom sm:my-auto sm:rounded-2xl short:max-h-[96dvh]">
        <header className="flex items-start gap-3 border-b border-border p-3 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))]">
          <Avatar trader={avatarTrader} size={40} />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="flex min-w-0 items-center gap-1.5 text-base font-semibold">
              <span className="truncate">{t.name}</span>
              {t.idVerified && <BadgeCheck className="size-4 shrink-0 text-live" aria-label="Verified Digital ID" />}
              <BusinessBadge trader={t} />
            </p>
            {t.foundingNumber ? <p><FoundingBadge num={t.foundingNumber} /></p> : null}
            {t.businessName && <p data-testid="trader-items-business" className="break-words text-sm font-semibold text-value">{t.businessName}{t.businessFocus ? ' · ' + t.businessFocus : ''}</p>}
            <p className="text-sm text-soft">
              {t.idVerified ? 'Verified Digital ID' : t.tagVerified ? 'Verified tag' : 'Digital ID not verified yet'}
              {hood ? ' · ' + hood : ''}
            </p>
            <div className="mt-1 flex flex-wrap gap-2">
              <ShareButton kind="trader" mode="floor" id={t.id} name={t.businessName || t.name} label={mine ? 'Share My Floor' : 'Share Floor'} testid="share-floor" />
              {isBusinessTrader(t) && (
                <ShareButton kind="business" id={t.id} name={t.businessName || t.name} noun={businessShareLabel(t.kind).noun} label={businessShareLabel(t.kind).button} testid="share-business" />
              )}
            </div>
            {!mine && (
              <button
                type="button"
                data-testid="trader-items-message"
                disabled={items.length === 0}
                onClick={() => message(items[0])}
                className="mt-1 inline-flex min-h-11 items-center justify-center gap-1.5 self-start rounded-lg bg-offer px-3 text-sm font-semibold text-offer-foreground disabled:opacity-40"
              >
                <MessageCircle className="size-4" aria-hidden="true" /> Message {t.name}
              </button>
            )}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" data-testid="trader-items-close" className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground">
            <X className="size-5" aria-hidden="true" />
          </button>
        </header>
        <div role="tablist" aria-label="Timeframe" className="grid grid-cols-2 gap-1 border-b border-border p-2 sm:grid-cols-4">
          {FRAMES.map((x) => (
            <button
              key={x.id}
              role="tab"
              type="button"
              aria-selected={frame === x.id}
              onClick={() => setFrame(x.id)}
              className={cn('min-h-11 rounded-md px-1 text-center text-sm font-medium leading-tight', frame === x.id ? 'bg-live text-live-foreground' : 'bg-secondary text-soft')}
            >
              {x.label} ({counts[x.id]})
            </button>
          ))}
        </div>
        {notice && <p role="status" data-testid="trader-items-notice" className="border-b border-border bg-value/10 px-3 py-2 text-sm text-value">{notice}</p>}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {shown.length === 0 ? (
            <p data-testid="trader-items-empty" className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm leading-relaxed text-soft">
              {items.length === 0 ? t.name + ' has nothing up for trade right now.' : f.empty}
            </p>
          ) : (
            <ul className="flex flex-col gap-2" data-testid="trader-items-list">
              {shown.map((i) => {
                const snippet = [i.brand, i.model, i.condition].filter(Boolean).join(' · ')
                return (
                  <li key={i.id} data-testid="trader-item-row" className="flex min-w-0 flex-col gap-2 rounded-lg bg-surface p-2 ring-1 ring-border">
                    <div className="flex min-w-0 items-center gap-3">
                      {i.photoId ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={'/api/photos/' + i.photoId} alt="" loading="lazy" className="size-12 shrink-0 rounded-md object-cover" />
                      ) : (
                        <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-md bg-secondary px-1 text-center text-xs font-bold leading-tight text-value">
                          {(getCategory(i.category)?.name ?? 'Item').split(/[ ,&]+/)[0].slice(0, 9)}
                        </span>
                      )}
                      <div className="flex min-w-0 flex-1 flex-col">
                        <span className="break-words text-sm font-semibold leading-snug">{i.title}</span>
                        {snippet && <span className="break-words text-sm text-soft">{snippet}</span>}
                        {i.story && <span data-testid="trader-item-story" className="line-clamp-2 break-words text-sm text-foreground/90"><span className="font-semibold text-offer">Story: </span>{i.story}</span>}
                        <span className="text-sm text-soft">
                          {ago(i.createdAt, ctx.now)}
                          {i.valueRef ? <> · trade value ref <span className="font-mono text-value">{i.valueRef}</span></> : null}
                        </span>
                      </div>
                    </div>
                    <div className={cn('grid gap-2', mine ? 'grid-cols-2' : 'grid-cols-3')}>
                      <button type="button" data-testid="trader-item-view" onClick={() => act(ctx.onView, i)} className="min-h-11 rounded-lg border border-border px-3 text-sm font-semibold">
                        View
                      </button>
                      <ShareButton kind="listing" id={i.id} name={i.title} by={t.name} label="Share" testid="share-listing" className="px-2" />
                      {!mine && (
                        <button
                          type="button"
                          data-testid="trader-item-message"
                          onClick={() => message(i)}
                          aria-label={'Message ' + t.name + ' about ' + i.title}
                          className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-offer px-2 text-sm font-semibold text-offer-foreground disabled:opacity-40"
                        >
                          <MessageCircle className="size-4" aria-hidden="true" /> Message
                        </button>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
