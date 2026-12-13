'use client'

import { FoundingBadge } from './founding-badge'
import { TraderItemsDropdown } from './trader-items-dropdown'
import { useEffect, useState } from 'react'
import { Clock, Ticket } from 'lucide-react'
import { send, useFloor } from '@/lib/floor-client'
import type { QueueLineView, QueueScope, QueueTicketView } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Avatar } from './avatar'
import { SectionTitle } from './bits'

const SLOT = 8

function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!active) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [active])
  return now
}

function mmss(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')
}

export function StatusBadge({ t }: { t: Pick<QueueTicketView, 'status' | 'position'> }) {
  const label = t.status === 'up_now' ? 'Up Now' : t.status === 'checked_in' ? 'Checked In' : t.status === 'on_deck' ? 'On Deck' : '#' + t.position + ' Waiting'
  return (
    <span
      data-testid="queue-status"
      data-status={t.status}
      className={cn(
        'shrink-0 rounded-full px-2 py-1 text-xs font-semibold',
        t.status === 'up_now' || t.status === 'checked_in' ? 'bg-live/15 text-live' : t.status === 'on_deck' ? 'bg-value/15 text-value' : 'bg-secondary text-muted-foreground',
      )}
    >
      {label}
    </span>
  )
}

function useQueueActions() {
  const { mutate } = useFloor()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  async function run(body: Record<string, unknown>) {
    setBusy(true)
    setError(null)
    try {
      await send('/api/queue', 'POST', body)
      await mutate()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update the queue')
    } finally {
      setBusy(false)
    }
  }
  return { busy, error, run }
}

function TicketRow({ t, busy, run, showControls }: { t: QueueTicketView; busy: boolean; run: (b: Record<string, unknown>) => Promise<void>; showControls: boolean }) {
  const now = useNow(t.expiresAt != null && (t.status === 'up_now' || t.status === 'checked_in'))
  const left = t.expiresAt != null ? t.expiresAt - now : null
  return (
    <li data-testid="queue-ticket" data-code={t.code} data-status={t.status} className={cn('flex min-w-0 flex-col gap-2 rounded-lg border p-2', t.mine ? 'border-live/50 bg-live/5' : 'border-border bg-surface')}>
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <span className="font-mono text-xs text-value">{t.code}</span>
        <Avatar trader={t.trader} size={24} />
        <span className="min-w-0 flex-1 break-words text-sm font-medium">{t.mine ? 'You' : t.trader.name}</span>
        {t.mine ? <FoundingBadge num={t.trader.foundingNumber} /> : <TraderItemsDropdown trader={t.trader} />}
        <StatusBadge t={t} />
      </div>
      <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
        {(t.status === 'up_now' || t.status === 'checked_in') && left != null ? (
          <span className="flex items-center gap-1 text-live"><Clock className="size-3" aria-hidden="true" /> {mmss(left)} left in your {t.slotMinutes}-min turn</span>
        ) : (
          <span>{t.position <= 1 ? 'Next up' : '~' + t.waitMinutes + ' min wait'}</span>
        )}
        {t.offeredItemTitle && <span className="min-w-0 break-words">offering {t.offeredItemTitle}</span>}
      </p>
      {showControls && (
        <div className="flex flex-wrap gap-2">
          {t.mine && t.status === 'up_now' && (
            <button type="button" disabled={busy} onClick={() => run({ action: 'check_in', ticketId: t.id })} className="min-h-11 flex-1 rounded-lg bg-live px-3 text-sm font-semibold text-live-foreground disabled:opacity-50">
              I’m Ready · Check In
            </button>
          )}
          {t.canComplete && (
            <button type="button" disabled={busy} onClick={() => run({ action: 'complete', ticketId: t.id })} className="min-h-11 flex-1 rounded-lg bg-offer px-3 text-sm font-semibold text-offer-foreground disabled:opacity-50">
              Complete Turn
            </button>
          )}
          {t.mine && (
            <button type="button" disabled={busy} onClick={() => run({ action: 'leave', ticketId: t.id })} className="min-h-11 rounded-lg border border-border px-3 text-sm text-muted-foreground disabled:opacity-50">
              Leave Queue
            </button>
          )}
        </div>
      )}
    </li>
  )
}

/** The Evenzo Digital Queue for one item or one Drop's handoff line. */
export function QueueStrip({ scope, targetId, label, canJoin = true, offerable = true }: { scope: QueueScope; targetId: string; label?: string; canJoin?: boolean; offerable?: boolean }) {
  const { data: floor } = useFloor()
  const { busy, error, run } = useQueueActions()
  const [offered, setOffered] = useState('')
  if (!floor) return null
  const line: QueueLineView | undefined = floor.queue.lines.find((l) => l.scope === scope && l.targetId === targetId)
  const count = line?.tickets.length ?? 0
  const mine = line?.tickets.find((t) => t.mine)
  const verified = !!floor.me?.tagVerified
  const myAvail = floor.myItems.filter((i) => i.status === 'available' && !i.inDrop)
  const slot = line?.slotMinutes ?? SLOT
  const hostSees = !!line?.tickets.some((t) => t.canComplete && !t.mine)
  const summary = count === 0 ? 'No line — you’re Up Now' : count + ' in queue · ~' + count * slot + ' min if you join'
  return (
    <section aria-label="Evenzo Digital Queue" data-testid={'queue-' + scope} className="flex min-w-0 flex-col gap-2 rounded-lg border border-value/40 bg-value/5 p-3">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-value">
        <Ticket className="size-3.5" aria-hidden="true" /> {label ?? 'Evenzo Digital Queue'}
      </p>
      {count > 0 && (
        <ol className="flex flex-col gap-2">
          {line!.tickets.map((t) => (
            <TicketRow key={t.id} t={t} busy={busy} run={run} showControls={t.mine || t.canComplete} />
          ))}
        </ol>
      )}
      {!mine && (
        <>
          <p className="text-sm text-muted-foreground" data-testid="queue-summary">{summary}</p>
          {canJoin && offerable && verified && myAvail.length > 0 && scope === 'item' && (
            <select value={offered} onChange={(e) => setOffered(e.target.value)} aria-label="Item you would offer" className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm">
              <option value="">Offer an item (optional)</option>
              {myAvail.map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}
            </select>
          )}
          {canJoin && (
            <button
              type="button"
              disabled={busy || !verified}
              onClick={() => run({ action: 'join', scope, targetId, offeredItemId: offered || undefined })}
              className="min-h-12 rounded-lg bg-value font-semibold text-value-foreground disabled:opacity-50"
            >
              {verified ? 'Join Evenzo Digital Queue' : floor.me ? 'Verify your Tag to join the queue' : 'Get your Tag to join the queue'}
            </button>
          )}
        </>
      )}
      {hostSees && <p className="text-xs text-muted-foreground">You can mark the Up Now turn complete when the handoff is done.</p>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </section>
  )
}

/** The signed-in trader's own active tickets, on Offers. */
export function MyQueueCard() {
  const { data: floor } = useFloor()
  const { busy, error, run } = useQueueActions()
  if (!floor) return null
  const mine = floor.queue.mine
  return (
    <section aria-label="Evenzo Digital Queue" data-testid="my-queue" className="flex flex-col gap-3">
      <SectionTitle>Evenzo Digital Queue · {mine.length}</SectionTitle>
      {mine.length === 0 ? (
        <p className="mx-4 rounded-lg border border-dashed border-border px-4 py-4 text-center text-sm leading-relaxed text-muted-foreground">
          No spots held. Tap Join Evenzo Digital Queue on any item or Drop handoff — a numbered turn, no standing in line.
        </p>
      ) : (
        <ul className="flex flex-col gap-3 px-4">
          {mine.map((t) => (
            <li key={t.id} className="flex min-w-0 flex-col gap-2 rounded-xl border border-border bg-card p-3">
              <p className="min-w-0 break-words text-sm font-semibold">{t.scope === 'drop' ? 'Handoff Line · ' : ''}{t.targetTitle}</p>
              <p className="text-xs text-muted-foreground">{t.area} · spot {t.position} in line{t.position > 1 ? ' · ~' + t.waitMinutes + ' min' : ''}</p>
              <ol><TicketRow t={t} busy={busy} run={run} showControls /></ol>
            </li>
          ))}
        </ul>
      )}
      {error && <p role="alert" className="px-4 text-sm text-destructive">{error}</p>}
    </section>
  )
}

/** Floor: live lines running right now, from real tickets only. */
export function FloorQueueStrip() {
  const { data: floor } = useFloor()
  if (!floor) return null
  const lines = floor.queue.lines
  const inLine = lines.reduce((s, l) => s + l.tickets.length, 0)
  const mine = floor.queue.mine
  return (
    <section data-testid="floor-queue" aria-label="Evenzo Digital Queue" className="mx-4 flex flex-col gap-1 rounded-xl border border-value/40 bg-value/5 p-3">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-value"><Ticket className="size-3.5" aria-hidden="true" /> Evenzo Digital Queue</p>
      <p className="text-sm">
        {lines.length === 0 ? 'No lines right now — every item is open.' : <><span className="font-mono text-value">{inLine}</span> trader{inLine === 1 ? '' : 's'} in <span className="font-mono text-value">{lines.length}</span> line{lines.length === 1 ? '' : 's'}.</>}
      </p>
      {mine.length > 0 && <p className="text-xs text-live">You hold {mine.length} spot{mine.length === 1 ? '' : 's'} — first: {mine[0].code} on {mine[0].targetTitle} ({mine[0].status === 'up_now' ? 'Up Now' : mine[0].status === 'checked_in' ? 'Checked In' : mine[0].status === 'on_deck' ? 'On Deck' : '#' + mine[0].position})</p>}
      <p className="text-xs text-muted-foreground">Join from any item’s Product Tag or a Drop’s handoff line. Each turn is {SLOT} minutes.</p>
    </section>
  )
}
