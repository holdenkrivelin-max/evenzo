'use client'

import { TraderItemsDropdown } from './trader-items-dropdown'
import { useState } from 'react'
import { getCategory, getNeighborhood, getTraderKind } from '@/lib/catalog'
import { meetLabel, timeAgo } from '@/lib/floor-client'
import type { FeedEvent, FloorPayload } from '@/lib/types'
import { cn } from '@/lib/utils'
import { LiveDot, Pct, SectionTitle, Trend } from './bits'
import { FloorQueueStrip } from './queue-view'
import { PlatformCountsStrip } from './platform-counts'

const FEED_VERB: Record<FeedEvent['kind'], string> = {
  listed: 'put up',
  offered: 'offered',
  countered_time: 'countered the time on',
  countered_item: 'countered with',
  accepted: 'agreed to swap',
  completed: 'swapped',
}

export function FloorView({ floor, onOpenCounts }: { floor: FloorPayload; onOpenCounts?: () => void }) {
  const [range, setRange] = useState<'week' | 'month'>('week')
  const top = [...floor.stats.categories]
    .filter((c) => c[range] > 0)
    .sort((a, b) => b[range] - a[range])
    .slice(0, 5)

  return (
    <div className="flex flex-col gap-6 py-4">
      <PlatformCountsStrip platform={floor.platform} onOpen={onOpenCounts} />

      <dl className="grid grid-cols-3 gap-2 px-4">
        <Count label="Online now" value={floor.counts.tradersOnline} tone="live" />
        <Count label="Items up" value={floor.counts.itemsListed} tone="offer" />
        <Count label="Trades / wk" value={floor.counts.tradesThisWeek} tone="value" />
      </dl>

      <p className="mx-4 rounded-lg border border-live/30 bg-live/5 px-3 py-2 text-xs leading-relaxed text-foreground/90" data-testid="nyc-banner">
        <span className="font-semibold text-live">New York City &amp; Long Island.</span> Evenzo trades across all 5 boroughs — Manhattan, Brooklyn, Queens, the Bronx and Staten Island — plus Nassau &amp; Suffolk. We started in Kips Bay.
      </p>

      <FloorQueueStrip />

      <section aria-labelledby="live-feed" className="flex flex-col gap-2">
        <SectionTitle>
          <span id="live-feed" className="flex items-center gap-2">
            <LiveDot /> Live on the floor
          </span>
        </SectionTitle>
        {floor.feed.length === 0 ? (
          <Empty>Nothing has moved yet. The first item posted shows up here the moment it goes up.</Empty>
        ) : (
          <ol className="flex flex-col" aria-live="polite">
            {floor.feed.slice(0, 12).map((e) => (
              <li key={e.id} className="flex gap-3 border-b border-border px-4 py-3 last:border-b-0">
                <span
                  className={cn(
                    'mt-2 size-2 shrink-0 rounded-full',
                    e.kind === 'completed' || e.kind === 'accepted' ? 'bg-live' : e.kind === 'listed' ? 'bg-value' : 'bg-offer',
                  )}
                  aria-hidden="true"
                />
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="text-pretty text-sm leading-relaxed">
                    <span className="font-medium">{e.actor.name}</span>{' '}
                    <span className="text-muted-foreground">{FEED_VERB[e.kind]}</span>{' '}
                    <span className={e.kind === 'completed' ? 'text-live' : 'text-foreground'}>{e.item.title}</span>
                    {e.otherItem && (
                      <>
                        <span className="text-muted-foreground"> {e.kind === 'accepted' ? 'for' : 'for'} </span>
                        <span>{e.otherItem.title}</span>
                      </>
                    )}
                    {e.counterpart && <span className="text-muted-foreground"> with {e.counterpart.name}</span>}
                  </p>
                  {e.actor.id && <TraderItemsDropdown trader={e.actor} className="self-start" />}
                  <p className="text-xs text-muted-foreground">
                    {getNeighborhood(e.actor.neighborhood)?.name} · {getTraderKind(e.actor.kind)?.name} ·{' '}
                    {getCategory(e.item.category)?.name} · {timeAgo(e.at, floor.serverTime)}
                    {e.meetAt && ` · meet ${meetLabel(e.meetAt)}`}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section aria-labelledby="top-trades" className="flex flex-col gap-2">
        <SectionTitle
          action={
            <div role="tablist" aria-label="Top Trades range" className="flex rounded-lg bg-secondary p-1">
              {(['week', 'month'] as const).map((r) => (
                <button
                  key={r}
                  role="tab"
                  type="button"
                  aria-selected={range === r}
                  onClick={() => setRange(r)}
                  className={cn(
                    'min-h-9 rounded-md px-3 text-xs font-medium capitalize',
                    range === r ? 'bg-value text-value-foreground' : 'text-muted-foreground',
                  )}
                >
                  {r}
                </button>
              ))}
            </div>
          }
        >
          <span id="top-trades">Top Trades</span>
        </SectionTitle>
        {top.length === 0 ? (
          <Empty>No trades have gone through this {range} yet — Top Trades fills from real trades only.</Empty>
        ) : (
          <ol className="flex flex-col gap-2 px-4">
            {top.map((c, i) => (
              <li key={c.category} className="flex items-center gap-3 rounded-lg bg-card px-3 py-3">
                <span className="w-5 font-mono text-sm text-value">{i + 1}</span>
                <span className="flex-1 text-sm font-medium">{getCategory(c.category)?.name}</span>
                <span className="font-mono text-xs text-muted-foreground">{c[range]} trades</span>
                <Pct value={range === 'week' ? c.weekShare : c.monthShare} />
                <Trend value={c.trend} />
              </li>
            ))}
          </ol>
        )}
      </section>

      <section aria-labelledby="movers" className="flex flex-col gap-2">
        <SectionTitle>
          <span id="movers">Moving fastest, by neighborhood</span>
        </SectionTitle>
        {floor.stats.movers.length === 0 ? (
          <Empty>No neighborhood has a trade this week yet.</Empty>
        ) : (
          <ul className="flex flex-col gap-2 px-4">
            {floor.stats.movers.map((m) => (
              <li key={m.neighborhood} className="flex items-center justify-between gap-2 rounded-lg bg-card px-3 py-3 text-sm">
                <span className="font-medium">{getNeighborhood(m.neighborhood)?.name}</span>
                <span className="text-muted-foreground">{getCategory(m.category)?.name}</span>
                <span className="flex items-center gap-2">
                  <Pct value={m.share} />
                  <span className="font-mono text-xs text-muted-foreground">({m.count})</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

function Count({ label, value, tone }: { label: string; value: number; tone: 'live' | 'offer' | 'value' }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl bg-card p-3">
      <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          'font-mono text-2xl font-semibold tabular-nums',
          tone === 'live' ? 'text-live' : tone === 'offer' ? 'text-offer' : 'text-value',
        )}
      >
        {value}
      </dd>
    </div>
  )
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="mx-4 rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm leading-relaxed text-muted-foreground">{children}</p>
}
