'use client'

import { Avatar } from './avatar'
import { getNeighborhood } from '@/lib/catalog'
import { bandLabel } from '@/lib/traderead'
import type { ItemTag, TradeRead } from '@/lib/types'
import { cn } from '@/lib/utils'
import { VoteBar } from './vote-bar'

const TONE = { close: 'border-live/50 bg-live/10 text-live', fair: 'border-value/50 bg-value/10 text-value', wide: 'border-offer/60 bg-offer/10 text-offer' } as const

/** Beck & Becka Trade Read: value alignment, go-through likelihood and (on a wide gap) closer-value picks. */
export function TradeReadCard({
  read,
  onPickMine,
  onPickFloor,
  pickFloorLabel = 'Switch to this',
  canPickFloor,
  busy,
}: {
  read: TradeRead
  onPickMine?: (itemId: string) => void
  onPickFloor?: (item: ItemTag) => void
  pickFloorLabel?: string
  canPickFloor?: (item: ItemTag) => boolean
  busy?: boolean
}) {
  return (
    <section aria-label="Beck and Becka trade read" data-band={read.band} className={cn('flex min-w-0 flex-col gap-3 rounded-xl border p-3', TONE[read.band])}>
      <p className="text-[11px] font-semibold uppercase tracking-widest">Beck &amp; Becka Trade Read</p>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-base font-semibold capitalize" data-testid="read-band">{bandLabel(read.band)}</p>
          <p className="text-xs text-foreground/80">Value alignment · {read.gapPct}% apart</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-mono text-2xl font-semibold tabular-nums" data-testid="read-likelihood">
            {read.likelihood === null ? '—' : read.likelihood + '%'}
          </p>
          <p className="text-[11px] text-foreground/80">go-through</p>
        </div>
      </div>
      <p className="break-words text-sm leading-relaxed text-foreground">{read.alignment}</p>
      <p className="break-words text-xs leading-relaxed text-foreground/80">
        <span className="font-semibold">Becka:</span> {read.likelihoodNote}
      </p>
      {read.baseline && (
        <p className="break-words text-xs leading-relaxed text-foreground/80">
          Floor baseline · {read.baseline.name}: avg ref {read.baseline.avg} across {read.baseline.n} real pieces ({read.baseline.min}–{read.baseline.max}).
        </p>
      )}
      {read.give.id && read.get.id && read.give.id !== read.get.id && <VoteBar itemA={read.give.id} itemB={read.get.id} canVote />}
      {read.band === 'wide' && (
        <div className="flex flex-col gap-2 border-t border-current/20 pt-3" data-testid="read-suggestions">
          <p className="text-sm font-semibold text-foreground">Look for something closer in value</p>
          {read.closerMine && onPickMine && (
            <button
              type="button"
              disabled={busy}
              onClick={() => onPickMine(read.closerMine!.id)}
              className="flex min-h-11 w-full items-center justify-between gap-2 rounded-lg bg-card px-3 py-2 text-left text-sm text-foreground disabled:opacity-50"
            >
              <span className="min-w-0 break-words">Use my closest-value item: <span className="font-medium">{read.closerMine.title}</span></span>
              <span className="shrink-0 font-mono text-xs text-value">ref {read.closerMine.valueRef}</span>
            </button>
          )}
          {read.closerMine && !onPickMine && (
            <p className="break-words text-sm text-foreground">From your floor list: {read.closerMine.title} (ref {read.closerMine.valueRef}, {read.closerMine.gapPct}% apart)</p>
          )}
          {read.closerFloor.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {read.closerFloor.map(({ item, gapPct }) => (
                <li key={item.id} className="flex min-w-0 items-center gap-2 rounded-lg bg-card px-3 py-2 text-sm text-foreground">
                  <span className="min-w-0 flex-1 break-words">
                    <span className="font-medium">{item.title}</span>
                    <span className="block text-xs text-muted-foreground">
                      <Avatar trader={item.owner} size={18} className="mr-1 align-middle" />{item.owner.name} · {getNeighborhood(item.owner.neighborhood)?.name} · ref {item.valueRef} · {gapPct}% apart
                    </span>
                  </span>
                  {onPickFloor && (!canPickFloor || canPickFloor(item)) && (
                    <button type="button" disabled={busy} onClick={() => onPickFloor(item)} className="min-h-11 shrink-0 rounded-lg border border-live/50 px-3 text-xs font-semibold text-live disabled:opacity-50">
                      {pickFloorLabel}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-foreground/80">Nothing closer in value is up on the floor right now.</p>
          )}
        </div>
      )}
    </section>
  )
}
