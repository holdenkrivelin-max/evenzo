'use client'

import { useState } from 'react'
import { ChevronDown, Send } from 'lucide-react'
import { BOROUGHS, getNeighborhood } from '@/lib/catalog'
import { send } from '@/lib/floor-client'
import { bandLabel, bandOf, gapPctOf } from '@/lib/traderead'
import type { FloorPayload } from '@/lib/types'
import { cn } from '@/lib/utils'
import { inputClass } from './bits'

/** Sample Sale Drops · message nearby traders who are up for a trade, right from the Drops page. Every message opens a real in-app offer: the other side can Accept, Reject or Counter. */
export function SampleSaleMessenger({ floor, onChange, onNeedJoin, onNeedVerify }: { floor: FloorPayload; onChange: () => void; onNeedJoin: () => void; onNeedVerify: () => void }) {
  const me = floor.me
  const myBorough = me ? getNeighborhood(me.neighborhood)?.borough ?? 'manhattan' : 'manhattan'
  const [open, setOpen] = useState(false)
  const [area, setArea] = useState<string>(myBorough)
  const myAvail = floor.myItems.filter((i) => i.status === 'available' && !i.inDrop)
  const [mine, setMine] = useState('')
  const [note, setNote] = useState('Saw you are up for a trade near me — want to swap from my Sample Sale Drop?')
  const [busy, setBusy] = useState<string | null>(null)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const myItem = myAvail.find((i) => i.id === mine) ?? myAvail[0]
  const nearby = floor.directory
    .filter((i) => i.status === 'available' && !i.inDrop && getNeighborhood(i.owner.neighborhood)?.borough === area)
    .sort((a, b) => Number(b.owner.online) - Number(a.owner.online) || (myItem ? Math.abs(a.valueRef - myItem.valueRef) - Math.abs(b.valueRef - myItem.valueRef) : 0))
    .slice(0, 12)

  async function message(theirItemId: string) {
    if (!me) return onNeedJoin()
    if (!me.tagVerified) return onNeedVerify()
    if (!myItem) return setMsg({ ok: false, text: 'Put an item up with the Plus first — that is what you trade with.' })
    setBusy(theirItemId)
    setMsg(null)
    try {
      await send('/api/offers', 'POST', { myItemId: myItem.id, theirItemId, message: 'Sample Sale Drop · ' + note.trim() })
      setMsg({ ok: true, text: 'Message sent with your trade offer. They can Accept, Reject or Counter with an item of equal trade value — follow it in Offers.' })
      onChange()
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : 'Could not send' })
    } finally {
      setBusy(null)
    }
  }

  return (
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
            <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={240} rows={2} className={cn(inputClass, 'h-auto min-h-16 py-2')} />
          </label>
          {msg && <p role={msg.ok ? 'status' : 'alert'} data-testid="sample-sale-msg" className={cn('rounded-lg p-3 text-sm', msg.ok ? 'bg-live/10 text-live' : 'bg-destructive/10 text-destructive')}>{msg.text}</p>}
          {nearby.length === 0 ? (
            <p className="rounded-lg bg-secondary p-3 text-sm text-soft" data-testid="sample-sale-empty">No traders in {BOROUGHS.find((b) => b.id === area)?.name} have an item up for trade right now — honest empty floor. Try another area.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {nearby.map((i) => {
                const gap = myItem ? gapPctOf(myItem.valueRef, i.valueRef) : null
                return (
                  <li key={i.id} data-testid="sample-sale-row" className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-surface p-3">
                    <p className="break-words text-sm"><span className="font-semibold">{i.owner.name}</span>{i.owner.online ? ' · online' : ''} · {getNeighborhood(i.owner.neighborhood)?.name} · up for trade: <span className="text-live">{i.title}</span></p>
                    <p data-testid="sample-sale-tally" className="text-sm text-soft">Beck &amp; Becka tally: yours ref <span className="font-mono text-value">{myItem?.valueRef ?? '—'}</span> vs theirs ref <span className="font-mono text-value">{i.valueRef}</span>{gap === null ? ' · put an item up to read the balance' : ' · ' + gap + '% apart — ' + bandLabel(bandOf(gap))}</p>
                    <button type="button" disabled={busy !== null || (!!me?.tagVerified && !myItem)} onClick={() => void message(i.id)} data-testid="sample-sale-send" className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-offer px-3 text-sm font-semibold text-offer-foreground disabled:opacity-50">
                      <Send className="size-4" aria-hidden="true" /> {busy === i.id ? 'Sending…' : !me ? 'Get my Tag to message' : !me.tagVerified ? 'Verify to message' : 'Message ' + i.owner.name + ' to trade'}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}
