'use client'

import { useState } from 'react'
import { MapPin, ShieldAlert, ShieldCheck } from 'lucide-react'
import { meetLabel, send } from '@/lib/floor-client'
import type { HandoffView, OfferView, StampHandoff } from '@/lib/types'
import { cn } from '@/lib/utils'
import { inputClass } from './bits'

const SAFETY_GUIDANCE = 'Step away to a staffed public space; call 911 in an emergency.'
export const etTime = (at: number) => new Date(at).toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }) + ' ET'
const TYPE_TONE: Record<string, string> = {
  'Police Safe Exchange': 'bg-live/15 text-live',
  'Public Library': 'bg-value/15 text-value',
  'Transit Plaza': 'bg-offer/15 text-offer',
}

function TypePill({ label }: { label: string | null }) {
  return <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', label ? TYPE_TONE[label] : 'bg-secondary text-foreground')}>{label ?? 'Public spot you chose'}</span>
}

/** Safe Trade Spot suggestions + tracked handoff (spot, I'm Here check-ins, Safety Alert) on an accepted trade. */
export function SafeHandoffCard({ offer, onChange }: { offer: OfferView; onChange: () => void }) {
  const h = offer.handoff
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [changing, setChanging] = useState(false)
  const [custom, setCustom] = useState('')
  const [when, setWhen] = useState('')
  if (!h) return null
  const done = !!offer.completedAt
  const name = offer.counterpart.name

  async function step(body: Record<string, unknown>) {
    setBusy(true)
    setError(null)
    try {
      await send(`/api/offers/${offer.id}/handoff`, 'POST', body)
      setChanging(false)
      setCustom('')
      onChange()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update the handoff')
    } finally {
      setBusy(false)
    }
  }
  const meetAt = when ? new Date(when).toISOString() : undefined
  const showPicker = !done && h.canPick && (!h.spot || changing)

  return (
    <section data-testid="safe-handoff" aria-label="Safe Trade Spot and tracked handoff" className={cn('flex min-w-0 flex-col gap-3 rounded-lg border p-3', h.paused ? 'border-value bg-value/10' : 'border-live/30 bg-live/5')}>
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-live">
        <ShieldCheck className="size-4 shrink-0" aria-hidden /> Safe Trade Spot · tracked handoff
      </p>
      <p data-testid="minutes-promise" className="text-sm font-medium text-foreground">Entire trade in minutes — nothing left on the curb. Meet in person, tap I&apos;m Here, scan the Product Tag, done.</p>

      {h.paused && (
        <div data-testid="handoff-paused" role="alert" className="flex flex-col gap-1 rounded-lg border border-value bg-value/15 p-3 text-sm">
          <p className="font-semibold text-value">Handoff paused for safety</p>
          <p>{SAFETY_GUIDANCE}</p>
          <p className="text-muted-foreground">{h.pausedByMe ? 'You paused this handoff. Resume only when you feel safe.' : `${name} paused this handoff. Nothing moves forward until they resume — you can still call off the swap below.`}</p>
          {h.pausedByMe && (
            <button type="button" disabled={busy} onClick={() => void step({ action: 'resume' })} className="mt-1 min-h-11 rounded-lg border border-value px-3 text-sm font-semibold text-value disabled:opacity-50">
              I feel safe — resume the handoff
            </button>
          )}
        </div>
      )}

      {h.spot && !showPicker && (
        <div data-testid="handoff-spot" className="flex min-w-0 flex-col gap-1 rounded-lg bg-surface p-3">
          <p className="flex items-start gap-2 text-sm font-semibold"><MapPin className="mt-0.5 size-4 shrink-0 text-live" aria-hidden /><span data-testid="handoff-spot-name" className="min-w-0 break-words">{h.spot.name}</span></p>
          <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <TypePill label={h.spot.typeLabel} />
            {h.spot.areaName && <span>{h.spot.areaName}</span>}
            {h.spot.address && <span className="break-words">{h.spot.address}</span>}
          </p>
          <p className="text-sm text-muted-foreground">{h.spot.why}</p>
          {h.meetAt && <p className="text-sm">Meet <span className="font-medium">{meetLabel(h.meetAt)}</span></p>}
          {h.canPick && (
            <button type="button" disabled={busy} onClick={() => setChanging(true)} className="mt-1 min-h-11 self-start rounded-lg border border-border px-3 text-sm disabled:opacity-50">Change the spot</button>
          )}
        </div>
      )}

      {showPicker && (
        <div data-testid="handoff-picker" className="flex min-w-0 flex-col gap-2">
          <p className="text-sm text-muted-foreground">
            No guessing where to meet. Evenzo picked public, well-lit spots for <span className="text-foreground">{h.myAreaName}</span> and <span className="text-foreground">{h.theirAreaName}</span>. Tap one:
          </p>
          <ul className="flex flex-col gap-2">
            {h.suggestions.map((s) => (
              <li key={s.id}>
                <button type="button" data-testid="spot-option" disabled={busy} onClick={() => void step({ action: 'pick_spot', spotId: s.id, meetAt })} className="flex min-h-11 w-full min-w-0 flex-col gap-1 rounded-lg border border-border bg-surface p-3 text-left disabled:opacity-50">
                  <span className="break-words text-sm font-semibold">{s.name}</span>
                  <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <TypePill label={s.typeLabel} />
                    <span>{s.areaName} · {s.boroughName}</span>
                  </span>
                  <span className="text-xs text-muted-foreground">{s.fit} · {s.milesA} mi from you / {s.milesB} mi from {name}{s.address ? ` · ${s.address}` : ''}</span>
                  <span className="text-xs text-foreground/80">{s.why}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="flex min-w-0 flex-col gap-2 rounded-lg border border-dashed border-border p-3">
            <label className="flex flex-col gap-1 text-sm">
              Meetup time (optional — default is the agreed {meetLabel(offer.meetAt)})
              <input type="datetime-local" aria-label="Meetup time" value={when} onChange={(e) => setWhen(e.target.value)} className={cn(inputClass, 'min-w-0 appearance-none px-2 text-sm')} />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              Or name your own public spot
              <input type="text" aria-label="Custom public spot" maxLength={80} value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="A busy, well-lit public place" className={cn(inputClass, 'min-w-0 px-2 text-sm')} />
            </label>
            <button type="button" disabled={busy || custom.trim().length < 3} onClick={() => void step({ action: 'pick_spot', customName: custom, meetAt })} className="min-h-11 rounded-lg border border-live/50 px-3 text-sm font-semibold text-live disabled:opacity-40">
              Use my public spot
            </button>
            <p className="text-xs text-muted-foreground">Public places only — never a home or private spot.</p>
          </div>
          {changing && <button type="button" onClick={() => setChanging(false)} className="min-h-11 rounded-lg border border-border text-sm">Keep the current spot</button>}
        </div>
      )}

      {h.spot && !done && (
        <div data-testid="handoff-checkins" className="flex flex-col gap-2">
          <CheckRow who="You" at={h.checkIns.me} action={!h.paused ? <button type="button" data-testid="im-here" disabled={busy} onClick={() => void step({ action: 'check_in' })} className="min-h-11 rounded-lg bg-live px-4 text-sm font-semibold text-live-foreground disabled:opacity-50">I&apos;m Here</button> : null} />
          <CheckRow who={name} at={h.checkIns.them} />
        </div>
      )}

      {done && <HandoffRecord offer={offer} h={h} />}

      {h.events.length > 0 && (
        <ul data-testid="handoff-log" className="flex flex-col gap-1 rounded-lg bg-surface p-3 text-sm">
          <li className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Safety log</li>
          {h.events.map((e) => (
            <li key={e.id} className={e.kind === 'alert' ? 'text-value' : 'text-live'}>
              {etTime(e.at)} · {e.byMe ? 'You' : e.byName} {e.kind === 'alert' ? 'raised a safety alert and paused the handoff' : 'resumed the handoff'}
            </li>
          ))}
        </ul>
      )}

      {!done && !h.paused && (
        <button type="button" data-testid="safety-alert" disabled={busy} onClick={() => void step({ action: 'safety_alert' })} className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-value bg-value/15 px-3 text-sm font-semibold text-value disabled:opacity-50">
          <ShieldAlert className="size-4 shrink-0" aria-hidden /> Safety Alert / Pause Handoff
        </button>
      )}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </section>
  )
}

function CheckRow({ who, at, action }: { who: string; at: number | null; action?: React.ReactNode }) {
  return (
    <div className="flex min-h-11 min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg bg-surface px-3 py-2">
      {at ? (
        <p data-testid="checked-in" className="min-w-0 break-words text-sm text-live">{who === 'You' ? 'You checked in at ' : `${who} checked in at `}{etTime(at)}</p>
      ) : (
        <>
          <p data-testid="waiting" className="min-w-0 break-words text-sm text-muted-foreground">{who === 'You' ? 'Tap when you arrive' : `Waiting for ${who}`}</p>
          {action}
        </>
      )}
    </div>
  )
}

function HandoffRecord({ offer, h }: { offer: OfferView; h: HandoffView }) {
  if (!h.spot) return <p className="text-sm text-muted-foreground">No Safe Trade Spot was logged for this trade.</p>
  const both = h.checkIns.me && h.checkIns.them
  return (
    <div data-testid="handoff-record" className="flex flex-col gap-1 text-sm">
      <p className="font-semibold">{h.safetyStatus === 'confirmed_safe' ? 'Both traders confirmed safe' : 'Completed — spot logged, check-ins incomplete'} · {h.spot.name}</p>
      <p className="text-muted-foreground">{h.spot.typeLabel ?? 'Public spot you chose'}{h.spot.areaName ? ` · ${h.spot.areaName}` : ''}</p>
      <p className="text-muted-foreground">You: {h.checkIns.me ? etTime(h.checkIns.me) : 'no check-in'} · {offer.counterpart.name}: {h.checkIns.them ? etTime(h.checkIns.them) : 'no check-in'}{both ? '' : ''}</p>
    </div>
  )
}

/** Permanent handoff record on a Trade Stamp (Profile / Stamps). */
export function StampHandoffRecord({ handoff }: { handoff: StampHandoff }) {
  return (
    <div data-testid="stamp-handoff" className="flex min-w-0 flex-col gap-1 rounded-lg bg-surface p-2 text-xs">
      <p className="flex flex-wrap items-center gap-2">
        <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', handoff.safetyStatus === 'confirmed_safe' ? 'bg-live/15 text-live' : 'bg-secondary text-foreground')}>
          {handoff.safetyStatus === 'confirmed_safe' ? 'Confirmed safe' : 'Spot logged'}
        </span>
        <span data-testid="stamp-spot" className="min-w-0 break-words font-semibold">Safe Trade Spot · {handoff.spotName}</span>
      </p>
      <p className="text-muted-foreground">{handoff.typeLabel ?? 'Public spot'}{handoff.areaName ? ` · ${handoff.areaName}` : ''}{handoff.address ? ` · ${handoff.address}` : ''}</p>
      <p data-testid="stamp-checkins" className="text-muted-foreground">{handoff.checkIns.length ? handoff.checkIns.map((c) => `${c.byMe ? 'You' : c.name} ${etTime(c.at)}`).join(' · ') : 'No check-ins logged'}{handoff.alertsLogged ? ` · ${handoff.alertsLogged} safety alert${handoff.alertsLogged === 1 ? '' : 's'} logged and resolved` : ''}</p>
    </div>
  )
}
