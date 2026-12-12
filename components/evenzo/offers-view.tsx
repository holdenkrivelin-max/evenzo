'use client'

import { TraderItemsDropdown } from './trader-items-dropdown'
import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { getNeighborhood } from '@/lib/catalog'
import { meetLabel, send, timeAgo } from '@/lib/floor-client'
import type { FloorPayload, OfferView } from '@/lib/types'
import { cn } from '@/lib/utils'
import { inputClass } from './bits'
import { LiveDot, SectionTitle } from './bits'
import { Avatar, PerkBadge } from './avatar'
import { Empty } from './floor-view'
import { CameraCapture } from './camera'
import { startAuthentication } from '@simplewebauthn/browser'
import { LotCard } from './clearout-view'
import { DecisionHint, TradeReadCard } from './trade-read'
import { UpForTrade } from './up-for-trade'
import { MyQueueCard } from './queue-view'
import { SafeHandoffCard } from './safe-handoff-card'
import { bandLabel, bandOf, gapPctOf, sideOf, tradeRead } from '@/lib/traderead'
import type { ItemTag } from '@/lib/types'

const LAST: Record<OfferView['lastAction'], string> = {
  offered: 'offered',
  countered_time: 'moved the time',
  countered_item: 'swapped an item',
  accepted: 'accepted',
  declined: 'declined',
}

export function OffersView({ floor, onChange, onMessage }: { floor: FloorPayload; onChange: () => void; onMessage: (item: ItemTag) => void }) {
  const inSwap = (o: OfferView) => o.status === 'accepted' && !o.completedAt
  const lotOpen = (l: FloorPayload['lots'][number]) => l.status === 'open' || (l.status === 'accepted' && !l.completedAt)
  const openLots = floor.lots.filter(lotOpen)
  const closedLots = floor.lots.filter((l) => !lotOpen(l)).slice(0, 10)
  const open = floor.offers.filter((o) => o.status === 'open' || inSwap(o))
  const closed = floor.offers.filter((o) => o.status !== 'open' && !inSwap(o)).slice(0, 10)
  return (
    <div className="flex flex-col gap-6 py-4">
      <div className="px-4">
        <UpForTrade floor={floor} onMessage={onMessage} />
      </div>
      <MyQueueCard />
      <section className="flex flex-col gap-3">
        <SectionTitle>Open · {open.length + openLots.length}</SectionTitle>
        {openLots.length > 0 && (
          <ul className="flex flex-col gap-3 px-4">
            {openLots.map((l) => (
              <li key={l.id}>
                <LotCard lot={l} floor={floor} onChange={onChange} />
              </li>
            ))}
          </ul>
        )}
        {open.length === 0 && openLots.length === 0 ? (
          <Empty>No open offers. Open Up for a trade? above, or search an item and tap Offer — Beck and Becka read the value match before you send.</Empty>
        ) : (
          <ul className="flex flex-col gap-3 px-4">
            {open.map((o) => (
              <li key={o.id}>
                <OfferCard offer={o} floor={floor} onChange={onChange} />
              </li>
            ))}
          </ul>
        )}
      </section>
      {closedLots.length > 0 && (
        <ul className="flex flex-col gap-3 px-4">
          {closedLots.map((l) => (
            <li key={l.id}>
              <LotCard lot={l} floor={floor} onChange={onChange} />
            </li>
          ))}
        </ul>
      )}
      {closed.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionTitle>Closed</SectionTitle>
          <ul className="flex flex-col gap-3 px-4">
            {closed.map((o) => (
              <li key={o.id}>
                <OfferCard offer={o} floor={floor} onChange={onChange} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function OfferCard({ offer, floor, onChange }: { offer: OfferView; floor: FloorPayload; onChange: () => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [swap, setSwap] = useState<'mine' | 'theirs' | null>(null)
  const [note, setNote] = useState('')
  const [when, setWhen] = useState('')

  const myAlternatives = floor.myItems.filter((i) => i.status === 'available' && i.id !== offer.myItem.id)
  const theirAlternatives = floor.directory.filter(
    (i) => i.status === 'available' && i.owner.id === offer.counterpart.id && i.id !== offer.theirItem.id,
  )

  async function act(body: Record<string, unknown>) {
    setBusy(true)
    setError(null)
    try {
      if (body.action === 'accept') {
        // Accepting is a trade: re-prove it is the verified Tag owner with the device passkey.
        const res = await fetch('/api/verify?op=assert', { cache: 'no-store' })
        const optionsJSON = await res.json()
        if (!res.ok) throw new Error(optionsJSON.error ?? 'Could not start the passkey check')
        body = { ...body, assertion: await startAuthentication({ optionsJSON }) }
      }
      const text = note.trim()
      if (text) body = { ...body, message: text }
      await send(`/api/offers/${offer.id}`, 'PATCH', body)
      setSwap(null)
      setNote('')
      setWhen('')
      onChange()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update')
    } finally {
      setBusy(false)
    }
  }

  const isOpen = offer.status === 'open'
  const canTalk = isOpen || (offer.status === 'accepted' && !offer.completedAt)
  const read = isOpen
    ? tradeRead({ give: sideOf(offer.myItem), get: sideOf(offer.theirItem), bands: floor.valueRead.bands, baselines: floor.valueRead.baselines, mine: floor.myItems, floor: floor.directory, timing: floor.valueRead.timing, choices: floor.valueRead.choices, queue: floor.queue, mode: offer.mode === 'stoop' ? 'Stoop Drop' : 'Floor Swap' })
    : null
  const tag = (mineRef: number, theirRef: number) => bandLabel(bandOf(gapPctOf(mineRef, theirRef)))
  return (
    <article
      className={cn(
        'flex flex-col gap-3 rounded-xl border bg-card p-4',
        offer.status === 'accepted' ? 'border-live/50' : isOpen && offer.myTurn ? 'border-offer/50' : 'border-border',
      )}
    >
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="flex items-center gap-2">
          <Avatar trader={offer.counterpart} size={32} />
          <LiveDot on={offer.counterpart.online} />
          <span className="font-medium">{offer.counterpart.name}</span>
          <PerkBadge tier={offer.counterpart.consistencyTier} />
          <span className="text-xs text-muted-foreground">{getNeighborhood(offer.counterpart.neighborhood)?.name}</span>
          <TraderItemsDropdown trader={offer.counterpart} />
        </span>
        <span
          className={cn(
            'rounded-full px-2 py-1 text-xs font-medium',
            offer.status === 'accepted'
              ? 'bg-live/15 text-live'
              : offer.status === 'declined'
                ? 'bg-secondary text-muted-foreground'
                : offer.myTurn
                  ? 'bg-offer/15 text-offer'
                  : 'bg-secondary text-muted-foreground',
          )}
        >
          {offer.status === 'open' ? (offer.myTurn ? 'Your move' : 'Their move') : offer.status === 'accepted' ? (offer.completedAt ? 'Traded' : 'Swap') : 'Closed'}
        </span>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div className="flex flex-col gap-1 rounded-lg bg-offer/10 p-3">
          <span className="text-xs uppercase tracking-wider text-offer">You give</span>
          <span className="text-pretty text-sm font-medium">{offer.myItem.title}</span>
          <span className="font-mono text-xs text-value">ref {offer.myItem.valueRef}</span>
        </div>
        <ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" />
        <div className="flex flex-col gap-1 rounded-lg bg-live/10 p-3">
          <span className="text-xs uppercase tracking-wider text-live">You get</span>
          <span className="text-pretty text-sm font-medium">{offer.theirItem.title}</span>
          <span className="font-mono text-xs text-value">ref {offer.theirItem.valueRef}</span>
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        Meet <span className="text-foreground">{meetLabel(offer.meetAt)}</span> · {offer.lastActorIsMe ? 'You' : offer.counterpart.name}{' '}
        {LAST[offer.lastAction]} {timeAgo(offer.updatedAt, floor.serverTime)}
      </p>

      {read && (
        <TradeReadCard
          read={read}
          onPickMine={offer.myTurn ? (id) => void act({ action: 'counter_item', side: 'mine', itemId: id }) : undefined}
          onPickFloor={offer.myTurn ? (item) => void act({ action: 'counter_item', side: 'theirs', itemId: item.id }) : undefined}
          canPickFloor={(i) => i.owner.id === offer.counterpart.id}
          pickFloorLabel="Ask for this instead"
          busy={busy}
        />
      )}

      <section aria-label="Messages" className="flex min-w-0 flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Messages</p>
        {offer.messages.length === 0 ? (
          <p className="text-xs text-muted-foreground">No messages yet.</p>
        ) : (
          <ul className="flex flex-col gap-2" data-testid="thread">
            {offer.messages.map((m) => (
              <li key={m.id} className={cn('max-w-[85%] break-words rounded-xl px-3 py-2 text-sm', m.byMe ? 'self-end bg-offer/20' : 'self-start bg-secondary')}>
                <span className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-muted-foreground">{!m.byMe && <Avatar trader={offer.counterpart} size={18} />}{m.byMe && floor.me && <Avatar trader={floor.me} size={18} />}{m.byMe ? 'You' : offer.counterpart.name} · {timeAgo(m.at, floor.serverTime)}{!m.byMe && offer.counterpart.consistencyTier === 'anchor' && <PerkBadge tier="anchor" />}</span>
                {m.text}
              </li>
            ))}
          </ul>
        )}
        {canTalk && (
          <div className="flex flex-col gap-2">
            <textarea
              aria-label="Message"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={300}
              rows={2}
              placeholder="Write a message — answers and counters carry it too"
              className={cn(inputClass, 'h-auto min-h-16 py-2 text-sm')}
            />
            <button type="button" disabled={busy || !note.trim()} onClick={() => act({ action: 'message' })} className="min-h-11 rounded-lg border border-border text-sm font-medium disabled:opacity-40">
              Send message
            </button>
          </div>
        )}
      </section>

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

      {isOpen && offer.myTurn && (
        <div className="flex flex-col gap-2">
          {read && <DecisionHint read={read} />}
          <div className="grid grid-cols-2 gap-2">
            <button type="button" disabled={busy} onClick={() => act({ action: 'accept' })} className="min-h-12 rounded-lg bg-live font-semibold text-live-foreground disabled:opacity-50">
              Accept
            </button>
            <button type="button" disabled={busy} onClick={() => act({ action: 'decline' })} className="min-h-12 rounded-lg border border-border text-sm disabled:opacity-50">
              Reject
            </button>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Counter the time">
            {(['later', 'tomorrow', 'weekend'] as const).map((s) => (
              <button key={s} type="button" disabled={busy} onClick={() => act({ action: 'counter_time', shift: s })} className="min-h-11 flex-1 rounded-lg border border-offer/40 px-2 text-sm capitalize text-offer disabled:opacity-50">
                {s === 'later' ? '+2 hrs' : s}
              </button>
            ))}
          </div>
          <div className="flex min-w-0 gap-2">
            <input type="datetime-local" aria-label="Counter with another time" value={when} onChange={(e) => setWhen(e.target.value)} className={cn(inputClass, 'min-w-0 flex-1 appearance-none px-2 text-sm')} />
            <button type="button" disabled={busy || !when} onClick={() => act({ action: 'counter_time', meetAt: new Date(when).toISOString() })} className="min-h-12 shrink-0 rounded-lg border border-offer/40 px-3 text-sm text-offer disabled:opacity-40">
              Counter time
            </button>
          </div>
          <div className="flex gap-2">
            <button type="button" disabled={busy || myAlternatives.length === 0} onClick={() => setSwap(swap === 'mine' ? null : 'mine')} className="min-h-11 flex-1 rounded-lg border border-border text-sm disabled:opacity-40">
              Swap my item
            </button>
            <button type="button" disabled={busy || theirAlternatives.length === 0} onClick={() => setSwap(swap === 'theirs' ? null : 'theirs')} className="min-h-11 flex-1 rounded-lg border border-border text-sm disabled:opacity-40">
              Ask for another
            </button>
          </div>
          {swap && (
            <ul className="flex flex-col gap-2">
              {(swap === 'mine' ? myAlternatives : theirAlternatives).map((i) => (
                <li key={i.id}>
                  <button type="button" disabled={busy} onClick={() => act({ action: 'counter_item', side: swap, itemId: i.id })} className="flex min-h-11 w-full items-center justify-between gap-2 rounded-lg bg-surface px-3 text-left text-sm">
                    <span className="min-w-0 flex-1 break-words">{i.title}</span>
                    <span className="shrink-0 text-right font-mono text-xs text-value">
                      ref {i.valueRef}
                      <span className="block font-sans text-xs text-muted-foreground">
                        {swap === 'mine' ? tag(i.valueRef, offer.theirItem.valueRef) : tag(offer.myItem.valueRef, i.valueRef)}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {isOpen && offer.stoopReopenedAt && (
        <p role="status" className="rounded-lg border border-offer/40 bg-offer/10 p-3 text-sm">
          The Stoop Drop pickup did not happen inside the agreed window (by {meetLabel(new Date(offer.stoopWindowEnd ?? offer.stoopReopenedAt).toISOString())}). The trade reopened — both items are back on the floor and this offer is open again.
        </p>
      )}
      {offer.status === 'accepted' && !offer.completedAt && offer.mode !== 'stoop' && offer.myItem.category !== 'vehicles' && offer.theirItem.category !== 'vehicles' && (
        <button type="button" disabled={busy} onClick={() => act({ action: 'stoop_choose' })} className="min-h-12 rounded-lg border border-live/50 text-sm font-semibold text-live disabled:opacity-50">
          Stoop Drop instead — no meetup (small items: pet gear, sealed snacks, games, tools, art supplies…)
        </button>
      )}
      {offer.handoff && <SafeHandoffCard offer={offer} onChange={onChange} />}
      {offer.status === 'accepted' && !offer.completedAt && <SwapPanel offer={offer} busy={busy} act={act} />}
      {offer.completedAt && (
        <p className="text-sm text-live">
          {offer.mode === 'stoop'
            ? 'Completed stoop trade — both stoop photos checked against the listings and both pickups confirmed. No meetup needed.'
            : 'Swap complete — both handoff photos checked against the listings and confirmed.'}
        </p>
      )}
      {isOpen && !offer.myTurn && (
        <button type="button" disabled={busy} onClick={() => act({ action: 'decline' })} className="min-h-11 rounded-lg border border-border text-sm text-muted-foreground disabled:opacity-50">
          Withdraw
        </button>
      )}
    </article>
  )
}

function SwapPanel({ offer, busy, act }: { offer: OfferView; busy: boolean; act: (b: Record<string, unknown>) => Promise<void> }) {
  const mine = offer.swap?.[offer.myItem.id]
  const theirs = offer.swap?.[offer.theirItem.id]
  const low = theirs && theirs.score < 60
  const stoop = offer.mode === 'stoop'
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-live/30 bg-live/5 p-3">
      <p className="text-xs uppercase tracking-wider text-live">{stoop ? 'Stoop Drop · Product Tag check' : 'The swap · Product Tag check'}</p>
      {stoop && (
        <p className="text-sm text-muted-foreground">
          No meetup. Leave your item on your stoop and confirm with a fresh photo; pick up theirs from their stoop and confirm it matches. Pickup window closes{' '}
          <span className="text-foreground">{offer.stoopWindowEnd ? meetLabel(new Date(offer.stoopWindowEnd).toISOString()) : ''}</span> — after that the trade reopens.
        </p>
      )}
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">1 · {stoop ? 'Leave on your stoop' : 'Your item'}: {offer.myItem.title}</p>
        {mine ? (
          <p className="text-sm text-muted-foreground">
            Handoff photo sent · matches your listing photo <span className="font-mono text-value">{mine.score}%</span> ·{' '}
            {mine.confirmed ? <span className="text-live">{offer.counterpart.name} confirmed it</span> : `waiting on ${offer.counterpart.name} to confirm`}
          </p>
        ) : (
          <CameraCapture purpose="swap" label={stoop ? 'Photo your item on your stoop' : 'Take the handoff photo of your item'} onCaptured={(photoId) => void act({ action: 'swap_photo', itemId: offer.myItem.id, photoId })} />
        )}
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">2 · {stoop ? 'Pick up from their stoop' : 'You receive'}: {offer.theirItem.title}</p>
        {!theirs ? (
          <p className="text-sm text-muted-foreground">Waiting on {offer.counterpart.name}’s fresh {stoop ? 'stoop' : 'handoff'} photo.</p>
        ) : theirs.confirmed ? (
          <p className="text-sm text-live">You confirmed it matches.</p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2">
              <figure className="flex flex-col gap-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/photos/${offer.theirItem.photoId}`} alt="Listing photo" className="aspect-square w-full rounded-md object-cover" />
                <figcaption className="text-xs text-muted-foreground">Listing photo</figcaption>
              </figure>
              <figure className="flex flex-col gap-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/photos/${theirs.photoId}`} alt="Handoff photo" className="aspect-square w-full rounded-md object-cover" />
                <figcaption className="text-xs text-muted-foreground">Fresh handoff photo</figcaption>
              </figure>
            </div>
            <p className={low ? 'text-sm text-offer' : 'text-sm text-muted-foreground'}>
              Photo match <span className="font-mono text-value">{theirs.score}%</span>
              {low ? ' — low. Look at the piece in front of you before confirming.' : ' — looks like the same piece.'}
            </p>
            <button type="button" disabled={busy} onClick={() => void act({ action: 'swap_confirm', itemId: offer.theirItem.id, override: !!low })} className="min-h-12 rounded-lg bg-live font-semibold text-live-foreground disabled:opacity-50">
              {low ? 'I checked — it is the same item' : stoop ? 'Picked up — it matches' : 'It matches — complete my side'}
            </button>
          </>
        )}
      </div>
      <button type="button" disabled={busy} onClick={() => void act({ action: 'cancel_swap' })} className="min-h-11 rounded-lg border border-border text-sm text-muted-foreground disabled:opacity-50">
        Not the item — call off the swap
      </button>
      {stoop && !mine && !theirs && (
        <button type="button" disabled={busy} onClick={() => void act({ action: 'stoop_meet' })} className="min-h-11 rounded-lg border border-border text-sm text-muted-foreground disabled:opacity-50">
          Switch back to meeting up
        </button>
      )}
    </div>
  )
}
