'use client'

import { FoundingBadge } from './founding-badge'
import { useState } from 'react'
import { ChevronDown, Send } from 'lucide-react'
import { startAuthentication } from '@simplewebauthn/browser'
import { BOROUGHS, getNeighborhood } from '@/lib/catalog'
import { meetLabel, send } from '@/lib/floor-client'
import { bandLabel, bandOf, gapPctOf } from '@/lib/traderead'
import type { FloorPayload, OfferView } from '@/lib/types'
import { cn } from '@/lib/utils'
import { inputClass } from './bits'
import { Avatar } from './avatar'
import { ValueTally } from './offers-view'
import { TradeTracker } from './trade-tracker'

export const SAMPLE_SALE_PREFIX = 'Sample Sale Drop · '
const MAX_RECIPIENTS = 5

/** Sample Sale Drops · message nearby traders who are up for a trade, right from the Drops page. Every message opens a real in-app offer: the other side can Accept, Reject or Counter right here in the Drops flow. */
export function SampleSaleMessenger({ floor, onChange, onNeedJoin, onNeedVerify }: { floor: FloorPayload; onChange: () => void; onNeedJoin: () => void; onNeedVerify: () => void }) {
  const me = floor.me
  const myBorough = me ? getNeighborhood(me.neighborhood)?.borough ?? 'manhattan' : 'manhattan'
  const [open, setOpen] = useState(true)
  const [area, setArea] = useState<string>(myBorough)
  const myAvail = floor.myItems.filter((i) => i.status === 'available' && !i.inDrop)
  const [mine, setMine] = useState('')
  const [note, setNote] = useState('Saw you are up for a trade near me — want to swap from my Sample Sale Drop?')
  const [busy, setBusy] = useState<string | null>(null)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const myItem = myAvail.find((i) => i.id === mine) ?? myAvail[0]
  const areaName = BOROUGHS.find((b) => b.id === area)?.name ?? 'that area'
  const nearby = floor.directory
    .filter((i) => i.status === 'available' && !i.inDrop && getNeighborhood(i.owner.neighborhood)?.borough === area)
    .sort((a, b) => (a.owner.foundingNumber ?? 1e9) - (b.owner.foundingNumber ?? 1e9) || Number(b.owner.online) - Number(a.owner.online) || (myItem ? Math.abs(a.valueRef - myItem.valueRef) - Math.abs(b.valueRef - myItem.valueRef) : 0))
  const shown = nearby.slice(0, 12)

  function guard() {
    if (!me) { onNeedJoin(); return false }
    if (!me.tagVerified) { onNeedVerify(); return false }
    if (!myItem) { setMsg({ ok: false, text: 'Put an item up with the Plus first — that is what you trade with.' }); return false }
    return true
  }
  const text = () => SAMPLE_SALE_PREFIX + (note.trim() || 'Up for a trade?')

  async function sendOne(theirItemId: string) {
    if (!guard()) return
    setBusy(theirItemId)
    setMsg(null)
    try {
      await send('/api/offers', 'POST', { myItemId: myItem!.id, theirItemId, message: text() })
      setMsg({ ok: true, text: 'Message sent with your trade offer. They can Accept, Reject or Counter — you will see the answer under Drop Trade Replies & Offers below.' })
      onChange()
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : 'Could not send' })
    } finally {
      setBusy(null)
    }
  }

  /** Primary Send: messages the nearby traders in the chosen area (closest-value item of each, up to 5 traders). */
  async function sendAll() {
    if (!guard()) return
    const perOwner = new Map<string, (typeof nearby)[number]>()
    for (const i of nearby) if (!perOwner.has(i.owner.id)) perOwner.set(i.owner.id, i)
    const targets = [...perOwner.values()].slice(0, MAX_RECIPIENTS)
    if (!targets.length) {
      setMsg({ ok: false, text: 'No traders in ' + areaName + ' have an item up for trade yet, so there is nobody to message right now — honest empty floor. Pick another area, or send once someone lists there.' })
      return
    }
    setBusy('all')
    setMsg(null)
    let sent = 0
    let last = ''
    for (const t of targets) {
      try {
        await send('/api/offers', 'POST', { myItemId: myItem!.id, theirItemId: t.id, message: text() })
        sent++
      } catch (e) {
        last = e instanceof Error ? e.message : 'Could not send'
      }
    }
    setBusy(null)
    setMsg(sent > 0
      ? { ok: true, text: 'Sent to ' + sent + ' nearby trader' + (sent === 1 ? '' : 's') + ' in ' + areaName + '. They can Accept, Reject or Counter — answers show up under Drop Trade Replies & Offers below.' + (sent < targets.length ? ' (' + (targets.length - sent) + ' skipped: ' + last + ')' : '') }
      : { ok: false, text: last || 'Could not send' })
    onChange()
  }

  return (
    <>
      <section className="mx-4 flex flex-col rounded-xl border-2 border-offer/50 bg-card" data-testid="sample-sale-messenger">
        <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} data-testid="sample-sale-toggle" className="flex min-h-14 items-center justify-between gap-2 px-4 text-left">
          <span className="flex flex-col">
            <span className="text-base font-bold text-offer">Sample Sale Drops · Message nearby traders</span>
            <span className="text-sm text-soft">Reach traders in your area who are up for a trade — Beck &amp; Becka show the trade values.</span>
          </span>
          <ChevronDown className={cn('size-5 shrink-0 transition-transform', open && 'rotate-180')} aria-hidden="true" />
        </button>
        {open && (
          <div className="flex flex-col gap-3 border-t border-border p-4">
            {!me ? (
              <button type="button" onClick={onNeedJoin} className="min-h-12 rounded-lg bg-offer font-semibold text-offer-foreground">Get my Tag to message traders</button>
            ) : !me.tagVerified ? (
              <button type="button" onClick={onNeedVerify} data-testid="sample-sale-verify" className="min-h-12 rounded-lg bg-offer font-semibold text-offer-foreground">Verify my Tag to message traders</button>
            ) : null}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-sm font-medium">Area
                <select value={area} onChange={(e) => setArea(e.target.value)} data-testid="sample-sale-area" className={inputClass}>
                  {BOROUGHS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-sm font-medium">Your item to trade
                <select value={myItem?.id ?? ''} onChange={(e) => setMine(e.target.value)} disabled={!myAvail.length} data-testid="sample-sale-mine" className={inputClass}>
                  {myAvail.length ? myAvail.map((i) => <option key={i.id} value={i.id}>{i.title} · ref {i.valueRef}</option>) : <option value="">Put an item up first</option>}
                </select>
              </label>
            </div>
            <label className="flex flex-col gap-1 text-sm font-medium">Message
              <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={240} rows={2} data-testid="sample-sale-note" className={cn(inputClass, 'h-auto min-h-16 py-2')} />
            </label>
            <button type="button" disabled={busy !== null} onClick={() => void sendAll()} data-testid="sample-sale-send-all" className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-offer px-4 text-base font-bold text-offer-foreground disabled:opacity-60">
              <Send className="size-5" aria-hidden="true" /> {busy === 'all' ? 'Sending…' : 'Send message to nearby traders'}
            </button>
            <p className="text-sm text-soft" data-testid="sample-sale-count">{nearby.length === 0 ? 'No traders in ' + areaName + ' have an item up for trade yet.' : new Set(nearby.map((i) => i.owner.id)).size + ' trader' + (new Set(nearby.map((i) => i.owner.id)).size === 1 ? '' : 's') + ' up for a trade in ' + areaName + ' — Send messages up to ' + MAX_RECIPIENTS + ' of them, or pick one below.'}</p>
            {msg && <p role={msg.ok ? 'status' : 'alert'} data-testid="sample-sale-msg" className={cn('rounded-lg p-3 text-sm', msg.ok ? 'bg-live/10 text-live' : 'bg-destructive/10 text-destructive')}>{msg.text}</p>}
            {shown.length === 0 ? (
              <p className="rounded-lg bg-secondary p-3 text-sm text-soft" data-testid="sample-sale-empty">Nobody in {areaName} is up for a trade right now — honest empty floor. Try another area.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {shown.map((i) => {
                  const gap = myItem ? gapPctOf(myItem.valueRef, i.valueRef) : null
                  return (
                    <li key={i.id} data-testid="sample-sale-row" className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-surface p-3">
                      <p className="break-words text-sm"><span className="font-semibold">{i.owner.name}</span>{i.owner.foundingNumber ? <> <FoundingBadge num={i.owner.foundingNumber} /></> : null}{i.owner.online ? ' · online' : ''} · {getNeighborhood(i.owner.neighborhood)?.name} · up for trade: <span className="text-live">{i.title}</span></p>
                      <p data-testid="sample-sale-tally" className="text-sm text-soft">Beck &amp; Becka tally: yours ref <span className="font-mono text-value">{myItem?.valueRef ?? '—'}</span> vs theirs ref <span className="font-mono text-value">{i.valueRef}</span>{gap === null ? ' · put an item up to read the balance' : ' · ' + gap + '% apart — ' + bandLabel(bandOf(gap))}</p>
                      <button type="button" disabled={busy !== null} onClick={() => void sendOne(i.id)} data-testid="sample-sale-send" className="flex min-h-11 items-center justify-center gap-2 rounded-lg border-2 border-offer px-3 text-sm font-semibold text-offer disabled:opacity-50">
                        <Send className="size-4" aria-hidden="true" /> {busy === i.id ? 'Sending…' : !me ? 'Get my Tag to message' : !me.tagVerified ? 'Verify to message' : 'Send to ' + i.owner.name}
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        )}
      </section>
      <DropReplies floor={floor} onChange={onChange} />
    </>
  )
}

const isDropOffer = (o: OfferView) => o.messages.some((m) => m.text.startsWith(SAMPLE_SALE_PREFIX))

/** Drop Trade Replies & Offers: every Sample Sale Drop message/offer, sent or received, with Accept / Reject / Counter right on the Drops page. */
function DropReplies({ floor, onChange }: { floor: FloorPayload; onChange: () => void }) {
  const mine = floor.offers.filter(isDropOffer).sort((a, b) => b.updatedAt - a.updatedAt)
  return (
    <section aria-label="Drop Trade Replies and Offers" data-testid="drop-replies" className="mx-4 flex flex-col gap-3 rounded-xl border-2 border-live/40 bg-card p-4">
      <h3 className="text-base font-bold text-live">Drop Trade Replies &amp; Offers</h3>
      {mine.length === 0 ? (
        <p data-testid="drop-replies-empty" className="text-sm text-soft">No Sample Sale Drop messages yet. When you message a nearby trader — or one messages you — the offer, Beck &amp; Becka&apos;s value tally and Accept / Reject / Counter show up right here.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {mine.map((o) => <DropOfferCard key={o.id} offer={o} floor={floor} onChange={onChange} />)}
        </ul>
      )}
    </section>
  )
}

function DropOfferCard({ offer, floor, onChange }: { offer: OfferView; floor: FloorPayload; onChange: () => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pick, setPick] = useState('')
  const open = offer.status === 'open'
  const last = offer.messages[offer.messages.length - 1]
  const alternatives = floor.myItems
    .filter((i) => i.status === 'available' && !i.inDrop && i.id !== offer.myItem.id)
    .sort((a, b) => gapPctOf(a.valueRef, offer.theirItem.valueRef) - gapPctOf(b.valueRef, offer.theirItem.valueRef))
  const chosen = alternatives.find((i) => i.id === pick) ?? alternatives[0]

  async function act(body: Record<string, unknown>) {
    setBusy(true)
    setError(null)
    try {
      if (body.action === 'accept') {
        const res = await fetch('/api/verify?op=assert', { cache: 'no-store' })
        const optionsJSON = await res.json()
        if (!res.ok) throw new Error(optionsJSON.error ?? 'Could not start the passkey check')
        body = { ...body, assertion: await startAuthentication({ optionsJSON }) }
      }
      await send('/api/offers/' + offer.id, 'PATCH', body)
      onChange()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update')
    } finally {
      setBusy(false)
    }
  }

  return (
    <li data-testid="drop-offer" data-status={offer.status} data-myturn={offer.myTurn ? '1' : '0'} className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-surface p-3">
      <p className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
        <Avatar trader={offer.counterpart} size={24} />
        <span className="break-words font-semibold">{offer.counterpart.name}</span>
        <FoundingBadge num={offer.counterpart.foundingNumber} />
        <span className="text-soft">· {offer.iAmInitiator ? 'you messaged them' : 'they messaged you'}</span>
        <span data-testid="drop-offer-state" className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', offer.status === 'accepted' ? 'bg-live/15 text-live' : open ? (offer.myTurn ? 'bg-offer/15 text-offer' : 'bg-secondary text-soft') : 'bg-secondary text-soft')}>
          {offer.status === 'accepted' ? (offer.completedAt ? 'Traded' : 'Accepted') : open ? (offer.myTurn ? 'Your answer' : 'Waiting on them') : 'Rejected'}
        </span>
      </p>
      <p className="break-words text-sm">You give <span className="font-semibold text-offer">{offer.myItem.title}</span> ⇄ you get <span className="font-semibold text-live">{offer.theirItem.title}</span></p>
      {last && <p className="break-words text-sm text-soft">“{last.text.replace(SAMPLE_SALE_PREFIX, '')}” — {last.byMe ? 'you' : offer.counterpart.name}</p>}
      <ValueTally offer={offer} />
      <p className="text-sm text-soft">Meet {meetLabel(offer.meetAt)}</p>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {open && offer.myTurn && (
        <div className="flex flex-col gap-2" data-testid="drop-offer-controls">
          <div className="grid grid-cols-2 gap-2">
            <button type="button" disabled={busy} onClick={() => void act({ action: 'accept' })} data-testid="drop-accept" className="evz-cta-live min-h-12 rounded-lg font-bold disabled:opacity-50">Accept</button>
            <button type="button" disabled={busy} onClick={() => void act({ action: 'decline' })} data-testid="drop-reject" className="min-h-12 rounded-lg border-2 border-border font-semibold text-foreground disabled:opacity-50">Reject</button>
          </div>
          <div className="flex flex-col gap-2 rounded-lg border border-offer/40 p-2">
            <p className="text-sm font-semibold text-offer">Counter with an item of equal trade value</p>
            {alternatives.length === 0 ? (
              <p className="text-sm text-soft">You have no other item up for trade to counter with — put one up with the Plus, or counter with a different time.</p>
            ) : (
              <>
                <select aria-label="Counter item" value={chosen?.id ?? ''} onChange={(e) => setPick(e.target.value)} data-testid="drop-counter-item" className={inputClass}>
                  {alternatives.map((i) => <option key={i.id} value={i.id}>{i.title} · ref {i.valueRef} · {bandLabel(bandOf(gapPctOf(i.valueRef, offer.theirItem.valueRef)))}</option>)}
                </select>
                <button type="button" disabled={busy || !chosen} onClick={() => chosen && void act({ action: 'counter_item', side: 'mine', itemId: chosen.id })} data-testid="drop-counter" className="min-h-12 rounded-lg border-2 border-offer font-semibold text-offer disabled:opacity-50">Counter with this item</button>
              </>
            )}
            <button type="button" disabled={busy} onClick={() => void act({ action: 'counter_time', shift: 'later' })} data-testid="drop-counter-time" className="min-h-11 rounded-lg border border-border text-sm text-soft disabled:opacity-50">Counter with a later time</button>
          </div>
        </div>
      )}
      {open && !offer.myTurn && <p className="text-sm text-soft">Waiting on {offer.counterpart.name} to Accept, Reject or Counter.</p>}
      {offer.status === 'accepted' && !offer.completedAt && <TradeTracker offer={offer} compact />}
      {offer.status === 'accepted' && <p className="text-sm text-soft">Accepted — pick the Safe Trade Spot and finish the handoff under Offers.</p>}
    </li>
  )
}
