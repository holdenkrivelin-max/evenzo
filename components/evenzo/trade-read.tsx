'use client'

import { TraderItemsDropdown } from './trader-items-dropdown'
import { Avatar } from './avatar'
import { getNeighborhood } from '@/lib/catalog'
import { bandLabel, dropLinkRead, fmtMinutes, queueWaitFor, MIN_ANSWERED } from '@/lib/traderead'
import type { FloorPayload, ItemTag, TradeRead } from '@/lib/types'
import { cn } from '@/lib/utils'
import { VoteBar } from './vote-bar'

const TONE = { close: 'border-live/50 bg-live/10 text-live', fair: 'border-value/50 bg-value/10 text-value', wide: 'border-offer/60 bg-offer/10 text-offer' } as const

const pctText = (p: number | null) => (p === null ? '—' : p + '%')

/** Full-trade time: the real median of completed swaps (+ live queue wait), or an honest empty state. */
export function TimeRow({ time }: { time: TradeRead['time'] }) {
  return (
    <div data-testid="read-time" className="flex min-w-0 flex-col gap-1 rounded-lg bg-card/70 p-2 text-foreground">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-widest">Full-trade time</span>
        <span data-testid="read-time-est" className="font-mono text-base font-semibold tabular-nums">{time.estimatedMinutes === null ? '—' : '~' + fmtMinutes(time.estimatedMinutes)}</span>
      </div>
      {time.sampleCount > 0 && (
        <p data-testid="read-time-actual" className="break-words text-xs text-foreground/80">
          Actual: median {fmtMinutes(time.actualMedianMinutes!)} · avg {fmtMinutes(time.actualAvgMinutes!)} · {time.sampleCount} completed swap{time.sampleCount === 1 ? '' : 's'}
        </p>
      )}
      {time.queueWaitMinutes > 0 && <p data-testid="read-time-queue" className="text-xs text-foreground/80">Includes {time.queueWaitMinutes} min live Digital Queue wait</p>}
      <p data-testid="read-time-note" className="break-words text-[11px] leading-snug text-foreground/70">{time.note}</p>
    </div>
  )
}

/** Accept / Counter / Decline / Full-swap percentages from real answered offers; "—" with the real count below 3. */
export function ChoiceStrip({ choices }: { choices: TradeRead['choices'] }) {
  const cells: { k: string; label: string; v: number | null }[] = [
    { k: 'accept', label: 'Accept', v: choices.acceptPct },
    { k: 'counter', label: 'Counter', v: choices.counterPct },
    { k: 'decline', label: 'Decline', v: choices.declinePct },
    { k: 'swap', label: 'Full swap', v: choices.completedSwapPct },
  ]
  return (
    <div data-testid="read-choices" className="flex min-w-0 flex-col gap-1 rounded-lg bg-card/70 p-2 text-foreground">
      <span className="text-[11px] font-semibold uppercase tracking-widest">Decision choices</span>
      <ul className="grid grid-cols-4 gap-1 text-center">
        {cells.map((c) => (
          <li key={c.k} className="min-w-0 rounded-md bg-background/60 px-1 py-1">
            <p data-testid={'choice-' + c.k} className="font-mono text-sm font-semibold tabular-nums">{pctText(c.v)}</p>
            <p className="truncate text-[10px] text-foreground/80">{c.label}</p>
          </li>
        ))}
      </ul>
      <p data-testid="choice-note" className="break-words text-[11px] leading-snug text-foreground/70">{choices.note}</p>
    </div>
  )
}

/** One compact line right above Accept / Counter / Reject: what real traders did and how long it takes. */
export function DecisionHint({ read }: { read: TradeRead }) {
  const c = read.choices
  const t = read.time
  return (
    <p data-testid="decision-hint" className="break-words rounded-lg bg-secondary px-3 py-2 text-xs leading-relaxed text-foreground">
      <span className="font-semibold">Real expectations · </span>
      {c.acceptPct === null ? c.answered + ' answered offer' + (c.answered === 1 ? '' : 's') + ' so far (% at ' + MIN_ANSWERED + ')' : 'Accept ' + c.acceptPct + '% · Counter ' + c.counterPct + '% · Decline ' + c.declinePct + '%'}
      {c.completedSwapPct !== null && ' · Full swap ' + c.completedSwapPct + '%'}
      {' · '}
      {t.estimatedMinutes === null ? 'no completed swaps yet' : '~' + fmtMinutes(t.estimatedMinutes) + ' to finish'}
    </p>
  )
}

/** Drop / Sample-Sale: real full-swap completion time and link accept %, "—" until real drops exist. */
export function DropReal({ floor, dropId, mode }: { floor: FloorPayload; dropId?: string; mode?: 'drop' | 'sample-sale' }) {
  const r = dropLinkRead(floor.valueRead.dropLinks, floor.valueRead.timing, mode ?? null)
  const q = dropId ? queueWaitFor(floor.queue, 'drop', dropId) : 0
  const est = r.time.estimatedMinutes === null ? null : r.time.estimatedMinutes + q
  return (
    <div data-testid="drop-real" className="flex min-w-0 flex-col gap-1 rounded-lg bg-secondary p-2 text-xs text-foreground">
      <p className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span><span className="font-semibold">Full-swap time </span><span data-testid="drop-real-time" className="font-mono font-semibold">{est === null ? '—' : '~' + fmtMinutes(est)}</span></span>
        <span><span className="font-semibold">Link accept </span><span data-testid="drop-real-accept" className="font-mono font-semibold">{pctText(r.acceptPct)}</span></span>
      </p>
      <p data-testid="drop-real-note" className="break-words text-[11px] leading-snug text-foreground/70">{r.time.note}{q > 0 ? ' Includes ' + q + ' min live queue wait.' : ''} · {r.note}</p>
    </div>
  )
}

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
      <TimeRow time={read.time} />
      <ChoiceStrip choices={read.choices} />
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
                      <Avatar trader={item.owner} size={18} className="mr-1 align-middle" />{item.owner.name} <TraderItemsDropdown trader={item.owner} /> · {getNeighborhood(item.owner.neighborhood)?.name} · ref {item.valueRef} · {gapPct}% apart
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
