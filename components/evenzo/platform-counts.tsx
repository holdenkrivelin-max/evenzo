'use client'

import { useState } from 'react'
import type { PlatformCounts, PlatformPeriod, PlatformWindowKey } from '@/lib/types'
import { cn } from '@/lib/utils'

const WINDOWS: { key: PlatformWindowKey; label: string; short: string }[] = [
  { key: 'today', label: 'Today', short: 'Today' },
  { key: 'week', label: 'This week', short: 'Week' },
  { key: 'month', label: 'This month', short: 'Month' },
  { key: 'all', label: 'All time', short: 'All' },
]
type History = 'day' | 'week' | 'month'
const HISTORY: { key: History; label: string }[] = [
  { key: 'day', label: 'By Day' },
  { key: 'week', label: 'By Week' },
  { key: 'month', label: 'By Month' },
]

const plural = (n: number, one: string, many = one + 's') => n + ' ' + (n === 1 ? one : many)

function Tile({ id, label, value, tone, children }: { id: string; label: string; value: number; tone: string; children?: React.ReactNode }) {
  return (
    <div data-testid={'pc-tile-' + id} className="flex min-w-0 flex-col gap-1 rounded-lg bg-background/60 p-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-foreground/80">{label}</p>
      <p data-testid={'pc-' + id} className={cn('font-mono text-3xl font-semibold tabular-nums', tone)}>{value}</p>
      {children}
    </div>
  )
}

/** Full card: Platform Trades & Traders for Today / This week / This month / All time plus By Day / Week / Month history. Real data only. */
export function PlatformCountsCard({ platform }: { platform: PlatformCounts }) {
  const [win, setWin] = useState<PlatformWindowKey>('today')
  const [hist, setHist] = useState<History>('day')
  const w = platform.windows[win]
  const rows: PlatformPeriod[] = hist === 'day' ? platform.daily : hist === 'week' ? platform.weekly : platform.monthly
  return (
    <section aria-label="Platform trades and traders" data-testid="platform-counts" className="flex min-w-0 flex-col gap-3 rounded-xl border border-live/40 bg-card p-3 text-foreground">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold">Platform Trades &amp; Traders</h3>
        <span className="rounded-full border border-live/50 bg-live/10 px-3 py-1 text-xs font-semibold text-live">Real data only</span>
      </div>

      <div role="tablist" aria-label="Counter timeframe" className="grid grid-cols-4 gap-1 rounded-xl border border-border bg-background/60 p-1">
        {WINDOWS.map((x) => (
          <button
            key={x.key}
            type="button"
            role="tab"
            aria-selected={win === x.key}
            data-testid={'pc-tab-' + x.key}
            onClick={() => setWin(x.key)}
            className={cn('min-h-11 min-w-0 rounded-lg px-1 text-sm font-semibold', win === x.key ? 'bg-live text-live-foreground' : 'text-foreground/80')}
          >
            {x.label}
          </button>
        ))}
      </div>
      <p data-testid="pc-note" className="text-xs text-foreground/80">{w.label} · {w.note} · New York time</p>

      <p data-testid="pc-split" className="text-sm font-semibold text-foreground">
        <span data-testid="pc-individuals">{platform.individualsTotal}</span> {platform.individualsTotal === 1 ? 'person' : 'people'} · <span data-testid="pc-businesses">{platform.businessesTotal}</span> {platform.businessesTotal === 1 ? 'business / showroom' : 'businesses / showrooms'}
      </p>

      <p data-testid="pc-safe" className="text-sm font-semibold text-foreground">
        Tracked Safe Handoffs: <span data-testid="pc-safe-total" className="font-mono text-live">{platform.safeHandoffs.total}</span>
        <span className="ml-1 text-xs font-normal text-foreground/80">· both traders checked in at a public Safe Trade Spot</span>
      </p>
      {platform.safeHandoffs.spots.length > 0 && (
        <ul data-testid="pc-safe-spots" className="flex flex-col gap-1 text-xs text-foreground/80">
          {platform.safeHandoffs.spots.slice(0, 3).map((s) => (
            <li key={s.id} className="break-words">{s.name} · {s.areaName} · <span className="font-mono text-live">{s.count}</span> {s.count === 1 ? 'handoff' : 'handoffs'}</li>
          ))}
        </ul>
      )}

      <div className="grid grid-cols-2 gap-2">
        <Tile id="trades" label="Trades Completed" value={w.trades} tone="text-live" />
        <Tile id="traders" label="Traders" value={win === 'all' ? platform.tradersTotal : w.tradersActive} tone="text-value">
          <p className="text-xs text-foreground/80"><span data-testid="pc-traders-total">{platform.tradersTotal}</span> total · <span data-testid="pc-traders-active">{w.tradersActive}</span> active</p>
          <p className="text-xs text-foreground/80"><span data-testid="pc-traders-joined">{w.tradersJoined}</span> new joined · <span data-testid="pc-traders-verified">{platform.tradersVerified}</span> verified</p>
        </Tile>
        <Tile id="items" label="Items Listed" value={w.itemsListed} tone="text-offer" />
        <Tile id="offers" label="Offers Sent" value={w.offersSent} tone="text-foreground" />
      </div>

      <div className="flex flex-col gap-2 border-t border-border pt-3">
        <p className="text-sm font-semibold">History Breakdown</p>
        <div role="tablist" aria-label="History breakdown" className="grid grid-cols-3 gap-1 rounded-xl border border-border bg-background/60 p-1">
          {HISTORY.map((x) => (
            <button
              key={x.key}
              type="button"
              role="tab"
              aria-selected={hist === x.key}
              data-testid={'pc-hist-' + x.key}
              onClick={() => setHist(x.key)}
              className={cn('min-h-11 rounded-lg px-1 text-sm font-semibold', hist === x.key ? 'bg-value text-value-foreground' : 'text-foreground/80')}
            >
              {x.label}
            </button>
          ))}
        </div>
        <div data-testid="pc-history" className="flex min-w-0 flex-col text-sm">
          <div className="grid grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))] gap-1 border-b border-border pb-1 text-xs font-semibold uppercase tracking-wide text-foreground/80">
            <span>Period</span>
            <span className="text-right">Trades</span>
            <span className="text-right">Traders</span>
            <span className="text-right">New</span>
          </div>
          {rows.map((r, i) => (
            <div key={i} data-testid="pc-row" className="grid grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))] items-center gap-1 border-b border-border/60 py-2 last:border-b-0">
              <span className="min-w-0 break-words text-sm">{r.label}</span>
              <span data-col="trades" className="text-right font-mono font-semibold tabular-nums text-live">{r.trades}</span>
              <span data-col="active" className="text-right font-mono font-semibold tabular-nums text-value">{r.tradersActive}</span>
              <span data-col="joined" className="text-right font-mono tabular-nums">{r.tradersJoined}</span>
            </div>
          ))}
        </div>
        <p className="text-xs leading-relaxed text-foreground/80">Traders = unique traders active in the period (joined, listed, offered or traded). New = joined that period. Exact counts from real activity, nothing padded.</p>
      </div>
    </section>
  )
}

/** Compact live counter strip for the Live Floor: quick Today / Week / Month / All pills and a tap-through to the full breakdown. */
export function PlatformCountsStrip({ platform, onOpen }: { platform: PlatformCounts; onOpen?: () => void }) {
  const [win, setWin] = useState<PlatformWindowKey>('today')
  const w = platform.windows[win]
  const traders = win === 'all' ? platform.tradersTotal : w.tradersActive
  return (
    <section aria-label="Live platform counter" data-testid="platform-strip" className="mx-4 flex min-w-0 flex-col gap-2 rounded-xl border border-live/40 bg-card p-3 text-foreground">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-live">Live counter · real data</p>
      </div>
      <div role="tablist" aria-label="Counter timeframe" className="grid grid-cols-4 gap-1">
        {WINDOWS.map((x) => (
          <button
            key={x.key}
            type="button"
            role="tab"
            aria-selected={win === x.key}
            data-testid={'strip-tab-' + x.key}
            onClick={() => setWin(x.key)}
            className={cn('min-h-11 rounded-full border px-1 text-sm font-semibold', win === x.key ? 'border-live bg-live text-live-foreground' : 'border-border text-foreground/80')}
          >
            {x.short}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <p data-testid="strip-line" className="text-base font-semibold tabular-nums">
          {plural(w.trades, 'trade')} · {plural(traders, 'trader')}
        </p>
        {onOpen && (
          <button type="button" data-testid="strip-open" onClick={onOpen} className="min-h-11 rounded-lg px-2 text-sm font-semibold text-live">
            Daily · weekly · monthly →
          </button>
        )}
      </div>
    </section>
  )
}
