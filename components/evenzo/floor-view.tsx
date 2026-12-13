'use client'

import { FoundingBadge } from './founding-badge'
import { ActiveTradesTracker } from './trade-tracker'
import { TraderItemsDropdown } from './trader-items-dropdown'
import { useState } from 'react'
import { getCategory, getNeighborhood, getTraderKind } from '@/lib/catalog'
import { meetLabel, timeAgo } from '@/lib/floor-client'
import type { FeedEvent, FloorPayload } from '@/lib/types'
import { cn } from '@/lib/utils'
import { LiveDot, Pct, SectionTitle, Trend } from './bits'
import { LivePulseStrip } from './live-pulse-view'
import { FloorQueueStrip } from './queue-view'
import { PlatformCountsStrip } from './platform-counts'
import { FutureBlueprintFloorCard } from './future-blueprint'
import { TradingPlacesFloorCard } from './trading-places-guide'
import { BusinessBadge, isBusinessTrader } from './business-badge'
import { ItemTagCard } from './item-tag'
import { FoundingCounter, EvenzoSpotlight, WhosOnline } from './founding-floor'
import type { ItemTag } from '@/lib/types'

type PeopleFilter = 'all' | 'people' | 'business'

const FEED_VERB: Record<FeedEvent['kind'], string> = {
  listed: 'put up',
  offered: 'offered',
  countered_time: 'countered the time on',
  countered_item: 'countered with',
  accepted: 'agreed to swap',
  completed: 'swapped',
}

export function FloorView({ floor, onOpenPulse, onOpenCounts, onOpenBlueprint, onOpenPlaces, onOffer, canOffer = false, busyId }: { floor: FloorPayload; onOpenPulse?: () => void; onOpenCounts?: () => void; onOpenBlueprint?: () => void; onOpenPlaces?: () => void; onOffer?: (item: ItemTag) => void; canOffer?: boolean; busyId?: string | null }) {
  const [range, setRange] = useState<'week' | 'month'>('week')
  const [who, setWho] = useState<PeopleFilter>('all')
  const pass = (t: { accountType?: 'individual' | 'business'; kind?: string }) => who === 'all' || (who === 'business') === isBusinessTrader(t)
  const seen = new Set<string>()
  const live = [...floor.directory, ...floor.myItems].filter((i) => i.status === 'available' && !i.inDrop && !seen.has(i.id) && !!seen.add(i.id))
  const bizListings = live.filter((i) => isBusinessTrader(i.owner)).length
  const listingCounts: Record<PeopleFilter, number> = { all: live.length, people: live.length - bizListings, business: bizListings }
  const shownItems = live.filter((i) => pass(i.owner)).sort((a, b) => b.createdAt - a.createdAt).slice(0, 8)
  const shownFeed = floor.feed.filter((e) => pass(e.actor)).slice(0, 12)
  const top = [...floor.stats.categories]
    .filter((c) => c[range] > 0)
    .sort((a, b) => b[range] - a[range])
    .slice(0, 5)

  return (
    <div className="flex flex-col gap-6 py-4">
      {onOpenPulse && <LivePulseStrip onOpen={onOpenPulse} />}

      <PlatformCountsStrip platform={floor.platform} onOpen={onOpenCounts} />

      <FoundingCounter founding={floor.founding} />

      <EvenzoSpotlight spotlight={floor.spotlight} />

      <dl className="grid grid-cols-3 gap-2 px-4">
        <Count label="Online now" value={floor.counts.tradersOnline} tone="live" />
        <Count label="Items up" value={floor.counts.itemsListed} tone="offer" />
        <Count label="Trades / wk" value={floor.counts.tradesThisWeek} tone="value" />
      </dl>

      <p className="mx-4 rounded-lg border border-live/30 bg-live/5 px-3 py-2 text-xs leading-relaxed text-foreground/90" data-testid="nyc-banner">
        <span className="font-semibold text-live">New York City &amp; Long Island.</span> Evenzo trades across all 5 boroughs — Manhattan, Brooklyn, Queens, the Bronx and Staten Island — plus Nassau &amp; Suffolk. We started in Kips Bay.
      </p>

      <FloorQueueStrip />
      <div className="px-4"><ActiveTradesTracker /></div>

      {onOpenPlaces && <TradingPlacesFloorCard onOpen={onOpenPlaces} />}

      {onOpenBlueprint && <FutureBlueprintFloorCard onOpen={onOpenBlueprint} />}

      <section aria-label="Who is trading" data-testid="floor-filter" className="mx-4 flex flex-col gap-2">
        <p data-testid="floor-welcome" className="text-sm font-medium text-foreground">Individuals, local shops, brands, studios &amp; showrooms—everyone who trades is welcome on the Evenzo Showroom Floor.</p>
        <div role="tablist" aria-label="Filter the floor" className="grid grid-cols-3 gap-1 rounded-xl border border-border bg-card p-1">
          {([
            ['all', 'All'],
            ['people', 'People'],
            ['business', 'Businesses'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={who === id}
              data-testid={'floor-filter-' + id}
              onClick={() => setWho(id)}
              className={cn('min-h-11 rounded-lg px-1 text-sm font-semibold', who === id ? 'bg-value text-[#0B1226]' : 'text-foreground/85')}
            >
              {label} ({listingCounts[id]})
            </button>
          ))}
        </div>
        <p data-testid="floor-split" className="text-sm text-soft">
          {floor.platform.individualsTotal} {floor.platform.individualsTotal === 1 ? 'person' : 'people'} · {floor.platform.businessesTotal} {floor.platform.businessesTotal === 1 ? 'business / showroom' : 'businesses / showrooms'} trading · counts show items up now
        </p>
      </section>

      <WhosOnline online={floor.online} />

      <section aria-label="Items on the floor" className="flex flex-col gap-3">
        <SectionTitle><span>Up on the floor now</span></SectionTitle>
        {shownItems.length === 0 ? (
          <Empty>{who === 'business' ? 'No business or showroom has listed an item yet.' : who === 'people' ? 'No individual has listed an item yet.' : 'No items are up yet. The first item with a real photo and story shows up here.'}</Empty>
        ) : (
          <div className="flex flex-col gap-3 px-4" data-testid="floor-items">
            {shownItems.map((item) => (
              <div key={item.id} data-testid="floor-item" data-account={isBusinessTrader(item.owner) ? 'business' : 'individual'}>
                <ItemTagCard item={item} onOffer={item.owner.id === floor.me?.id ? undefined : onOffer} canOffer={canOffer} busy={busyId === item.id} />
              </div>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="live-feed" className="flex flex-col gap-2">
        <SectionTitle>
          <span id="live-feed" className="flex items-center gap-2">
            <LiveDot /> Live on the floor
          </span>
        </SectionTitle>
        {shownFeed.length === 0 ? (
          <Empty>{who === 'all' ? 'Nothing has moved yet. The first item posted shows up here the moment it goes up.' : 'Nothing has moved from ' + (who === 'business' ? 'businesses or showrooms' : 'individuals') + ' yet.'}</Empty>
        ) : (
          <ol className="flex flex-col" aria-live="polite">
            {shownFeed.map((e) => (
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
                    <span className="font-medium">{e.actor.name}</span> <BusinessBadge trader={e.actor} />{' '}
                    <span className="text-muted-foreground">{FEED_VERB[e.kind]}</span>{' '}
                    <span className={e.kind === 'completed' ? 'text-live' : 'text-foreground'}>{e.item.title}</span>
                    {e.otherItem && (
                      <>
                        <span className="text-muted-foreground"> {e.kind === 'accepted' ? 'for' : 'for'} </span>
                        <span>{e.otherItem.title}</span>
                      </>
                    )}
                    {e.counterpart && <span className="text-muted-foreground"> with {e.counterpart.name}</span>}{e.counterpart?.foundingNumber ? <> <FoundingBadge num={e.counterpart.foundingNumber} /></> : null}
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
                    'min-h-11 rounded-md px-3 text-sm font-medium capitalize',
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
      <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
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
