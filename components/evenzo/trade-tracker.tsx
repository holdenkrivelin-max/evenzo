'use client'

import { useEffect, useState } from 'react'
import { CheckCircle2, Circle, Timer } from 'lucide-react'
import { useFloor } from '@/lib/floor-client'
import type { OfferView } from '@/lib/types'
import { cn } from '@/lib/utils'

const MIN = 60_000
/** Minutes each step after both traders arrive (fresh Tag photo, receiver check, stamp). Real handoffs run in minutes. */
const STEP_MIN = 2

export interface TrackStep { id: string; label: string; done: boolean }

/** Live tracking state of one trade, identical for both sides (computed from the shared offer record). */
export function trackTrade(o: OfferView, now: number) {
  const accepted = o.status === 'accepted'
  const done = !!o.completedAt
  const h = o.handoff
  const mine = o.swap?.[o.myItem.id]
  const theirs = o.swap?.[o.theirItem.id]
  const tagOk = !!mine && !!theirs && mine.score >= 60 && theirs.score >= 60
  const steps: TrackStep[] = [
    { id: 'accepted', label: 'Offer Accepted', done: accepted },
    { id: 'spot', label: 'Safe Trade Spot set', done: done || !!h?.spot },
    { id: 'checkin', label: 'Safe Trade Spot Check-In', done: done || (!!h?.checkIns.me && !!h?.checkIns.them) },
    { id: 'tag', label: 'Tag Verified', done: done || tagOk },
    { id: 'handoff', label: 'Handoff', done: done || (!!mine?.confirmed || !!theirs?.confirmed) },
    { id: 'stamped', label: 'Trade Stamped', done },
  ]
  const current = steps.findIndex((s) => !s.done)
  const meetMs = new Date(h?.meetAt ?? o.meetAt).getTime()
  const arrived = steps[2].done
  const remainingAfterArrival = steps.slice(3).filter((s) => !s.done).length
  let etaMs: number | null = null
  if (!done && o.status !== 'declined') {
    const start = arrived ? now : Math.max(now, meetMs)
    etaMs = start + remainingAfterArrival * STEP_MIN * MIN + (o.status === 'open' ? STEP_MIN * MIN : 0)
  }
  return { steps, current, etaMs, done, paused: !!h?.paused }
}

const etLabel = (ms: number) => new Date(ms).toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: '2-digit' }) + ' ET'
function etaText(etaMs: number, now: number) {
  const mins = Math.max(1, Math.round((etaMs - now) / MIN))
  const span = mins < 90 ? '~' + mins + ' min' : mins < 48 * 60 ? '~' + Math.round(mins / 60) + ' h' : '~' + Math.round(mins / 1440) + ' days'
  return span + ' · done by ' + etLabel(etaMs)
}

function useNow(ms = 15_000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), ms); return () => clearInterval(t) }, [ms])
  return now
}

export function TradeTracker({ offer, compact = false }: { offer: OfferView; compact?: boolean }) {
  const now = useNow()
  if (offer.status === 'declined') return null
  const t = trackTrade(offer, now)
  return (
    <section aria-label="Live trade tracking" data-testid="trade-tracker" className="flex min-w-0 flex-col gap-2 rounded-lg border border-value/40 bg-value/5 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-value"><Timer className="size-3.5" aria-hidden="true" /> Live tracking · both traders see this</p>
        <p data-testid="trade-eta" className="text-sm font-semibold text-foreground">
          {t.done ? 'Trade Stamped · complete' : t.paused ? 'Paused for safety' : offer.status === 'open' ? 'Waiting on an answer · est. ' + etaText(t.etaMs!, now) : 'Est. completion ' + etaText(t.etaMs!, now)}
        </p>
      </div>
      <ol className={cn('grid gap-1.5', compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2')}>
        {t.steps.map((s, i) => (
          <li key={s.id} data-testid={'track-' + s.id} data-done={s.done ? '1' : '0'} className={cn('flex items-center gap-2 text-sm', s.done ? 'text-live' : i === t.current ? 'font-semibold text-foreground' : 'text-soft')}>
            {s.done ? <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" /> : <Circle className="size-4 shrink-0" aria-hidden="true" />}
            {s.label}{i === t.current && !t.done ? ' · now' : ''}
          </li>
        ))}
      </ol>
    </section>
  )
}

/** Every trade in motion for the signed-in trader — shown on the Evenzo Digital Queue card. */
export function ActiveTradesTracker() {
  const { data: floor } = useFloor()
  if (!floor?.me) return null
  const moving = floor.offers.filter((o) => o.status === 'accepted' && !o.completedAt)
  if (!moving.length) return null
  return (
    <div className="flex flex-col gap-2" data-testid="active-trades">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Trades in motion</p>
      {moving.map((o) => (
        <div key={o.id} className="flex flex-col gap-1">
          <p className="break-words text-sm"><span className="text-offer">{o.myItem.title}</span> ⇄ <span className="text-live">{o.theirItem.title}</span> · with {o.counterpart.name}</p>
          <TradeTracker offer={o} compact />
        </div>
      ))}
    </div>
  )
}
