'use client'

import { Award, Sparkles } from 'lucide-react'
import type { FoundingStats, OnlineTrader, SpotlightTrade } from '@/lib/types'
import { getNeighborhood } from '@/lib/catalog'
import { Avatar } from './avatar'
import { LiveDot, SectionTitle } from './bits'
import { FoundingBadge } from './founding-badge'
import { TraderItemsDropdown } from './trader-items-dropdown'

/** THE FIRST 50 — live counter, real count only. */
export function FoundingCounter({ founding }: { founding: FoundingStats }) {
  const done = founding.foundingRemaining <= 0
  return (
    <section aria-label="The First 50 — Founding Traders" data-testid="founding-counter" data-remaining={founding.foundingRemaining} className="mx-4 flex flex-col gap-1 rounded-xl border border-[#FFC53D]/60 bg-[#FFC53D]/10 p-3">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#FFC53D]"><Award className="size-4" aria-hidden="true" /> The First 50 · Founding Traders</p>
      <p data-testid="founding-counter-text" className="text-base font-bold text-[#F7F9FF]">
        {done ? 'All 50 Founding Trader stamps are claimed.' : `Founding Trader stamps remaining: ${founding.foundingRemaining} of ${founding.foundingTotal}`}
      </p>
      <p className="text-sm text-soft">The first 50 traders to verify their Digital ID Tag get a permanent, numbered Founding Trader stamp — #1 to #50, never issued again.</p>
    </section>
  )
}

/** Evenzo Spotlight — the newest real completed trade with a Founding Trader on at least one side. Honest empty state until one completes. */
export function EvenzoSpotlight({ spotlight }: { spotlight: SpotlightTrade[] }) {
  const s = spotlight[0]
  return (
    <section aria-labelledby="evenzo-spotlight" data-testid="evenzo-spotlight" data-count={spotlight.length} className="mx-4 flex flex-col gap-2 rounded-xl border border-live/40 bg-card p-3">
      <p id="evenzo-spotlight" className="flex items-center gap-2 text-sm font-bold text-live"><Sparkles className="size-4" aria-hidden="true" /> Evenzo Spotlight</p>
      {!s ? (
        <p data-testid="spotlight-empty" className="text-sm leading-relaxed text-soft">No founding trade has completed yet. The first real completed trade involving a Founding Trader will be featured here — both traders and both items.</p>
      ) : (
        <div data-testid="spotlight-trade" className="flex min-w-0 flex-col gap-2">
          {[s.a, s.b].map((side, i) => (
            <div key={side.trader.id + i} className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
              <Avatar trader={side.trader} size={32} />
              <span data-testid="spotlight-trader" className="break-words font-semibold">{side.trader.name}</span>
              <FoundingBadge num={side.trader.foundingNumber} />
              <span className="text-soft">traded</span>
              <span data-testid="spotlight-item" className="break-words text-live">{side.gave}</span>
            </div>
          ))}
          <p className="text-xs text-soft">
            {s.code ? <span className="font-mono text-value">{s.code}</span> : 'Trade Stamp'} · completed {new Date(s.completedAt).toLocaleString('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })} ET{s.areaName ? ' · ' + s.areaName : ''}
          </p>
        </div>
      )}
    </section>
  )
}

/** Who's Online — Founding Traders first (#1..#50), then everyone else (the server sends them in that order). */
export function WhosOnline({ online }: { online: OnlineTrader[] }) {
  return (
    <section aria-labelledby="whos-online" data-testid="whos-online" className="flex flex-col gap-2">
      <SectionTitle><span id="whos-online" className="flex items-center gap-2"><LiveDot /> Who’s Online</span></SectionTitle>
      {online.length === 0 ? (
        <p className="mx-4 rounded-lg border border-dashed border-border px-4 py-4 text-center text-sm text-muted-foreground">No other traders are online right now.</p>
      ) : (
        <ul className="flex flex-col gap-2 px-4">
          {online.slice(0, 20).map((o) => (
            <li key={o.trader.id} data-testid="online-trader" data-founding={o.trader.foundingNumber ?? ''} className="flex min-w-0 flex-wrap items-center gap-2 rounded-lg bg-card px-3 py-2 text-sm">
              <Avatar trader={o.trader} size={32} />
              <span className="min-w-0 break-words font-semibold">{o.trader.name}</span>
              <TraderItemsDropdown trader={o.trader} />
              <span className="text-xs text-muted-foreground">{getNeighborhood(o.trader.neighborhood)?.name}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
