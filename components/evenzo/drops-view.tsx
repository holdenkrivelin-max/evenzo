'use client'

import { FoundingBadge } from './founding-badge'
import { TraderItemsDropdown } from './trader-items-dropdown'
import { SampleSaleMessenger } from './sample-sale-message'
import { BrandField } from './brand-field'
import { ValueGuideStrip, useValueRef } from './value-guide-strip'
import { useState } from 'react'
import { startAuthentication } from '@simplewebauthn/browser'
import { CATEGORIES, getCategory, getNeighborhood } from '@/lib/catalog'
import { send, timeAgo } from '@/lib/floor-client'
import type { DropEntryView, DropLinkView, DropView, FloorPayload, ItemTag } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Field, LiveDot, SectionTitle, inputClass } from './bits'
import { Avatar, PerkBadge } from './avatar'
import { CameraCapture } from './camera'
import { StoryField } from './story-field'
import { GuidelineBox } from './guideline-box'
import { useTitleGuideline } from './title-guideline'
import { ConditionField } from './condition-field'
import { expiryProblem } from '@/lib/catalog'
import { descriptionProblem } from '@/lib/item-description'
import { LEGAL_ERROR } from '@/lib/legal-guidelines'
import { LegalComplianceField } from './legal-compliance-field'
import { Empty } from './floor-view'
import { PieceFacts } from './item-tag'
import { AreaOptions } from './area-options'
import { QueueStrip } from './queue-view'
import { DropReal } from './trade-read'

const TZ = 'America/New_York'
const whenLabel = (ms: number) =>
  new Date(ms).toLocaleString('en-US', { timeZone: TZ, weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' })
const clock = (ms: number) => new Date(ms).toLocaleTimeString('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' })
const hoodName = (id: string) => (id === 'floor' ? 'Whole floor' : (getNeighborhood(id)?.name ?? id))
const catName = (id: string) => (id === 'any' ? 'Any category' : (getCategory(id)?.name ?? id))

export function DropsView({
  floor,
  onChange,
  onNeedJoin,
  onNeedVerify,
}: {
  floor: FloorPayload
  onChange: () => void
  onNeedJoin: () => void
  onNeedVerify: () => void
}) {
  const me = floor.me
  const [hosting, setHosting] = useState(false)
  const live = floor.drops.filter((d) => d.status === 'open')
  const upcoming = floor.drops.filter((d) => d.status === 'upcoming')
  const closed = floor.drops.filter((d) => d.status === 'closed')

  function hostButton(label: string) {
    return (
      <button
        type="button"
        onClick={() => (!me ? onNeedJoin() : !me.tagVerified ? onNeedVerify() : setHosting((v) => !v))}
        className="min-h-12 w-full rounded-lg bg-offer font-semibold text-offer-foreground"
      >
        {!me ? 'Get my Tag to host a Drop' : !me.tagVerified ? 'Verify my Tag to host a Drop' : hosting ? 'Close the form' : label}
      </button>
    )
  }

  return (
    <div className="flex flex-col gap-6 py-4">
      <section className="flex flex-col gap-2 px-4">
        <h2 className="text-xl font-bold">Drops &amp; Sample-Sale Trades</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Sample sales draw lines around the block. Here the line is the app. Enter with one piece, and when the drop opens Beck runs the chain — balancing value and fit link by link — and Becka walks you through your link. Nothing is bought or sold. Every entry is a trade.
        </p>
        <p className="text-xs text-muted-foreground">
          {floor.dropStats.closed === 0
            ? 'No drop has closed yet — records and counts fill from real drops only.'
            : floor.dropStats.closed + ' drop' + (floor.dropStats.closed === 1 ? '' : 's') + ' closed · ' + floor.dropStats.piecesMoved + ' pieces moved'}
        </p>
        <p data-testid="founding-first-entry-note" className="rounded-lg border border-[#FFC53D]/50 bg-[#FFC53D]/10 px-3 py-2 text-sm font-medium text-[#FFC53D]">
          Founding Trader · First Entry — Founding Traders (the first 50 verified) get an early queue position ahead of non-founding traders in every Sample Sale Drop.
        </p>
      </section>
      <SampleSaleMessenger floor={floor} onChange={onChange} onNeedJoin={onNeedJoin} onNeedVerify={onNeedVerify} />

      <div className="flex flex-col gap-3 px-4">
        {hostButton('Schedule a Drop or Sample-Sale Drop')}
        {hosting && me?.tagVerified && <HostForm me={me} onDone={() => { setHosting(false); onChange() }} />}
      </div>

      {floor.drops.length === 0 && (
        <div className="flex flex-col gap-3 rounded-xl border border-dashed border-border mx-4 p-4 text-sm leading-relaxed text-muted-foreground">
          <p className="font-semibold text-foreground">No Drops are scheduled yet.</p>
          <p>
            A <span className="text-offer">Sample-Sale Drop</span> is a clothing-first trading event with no line and no cash: sample-sale hosts, brands and boutiques enter sample pieces and overstock, and people enter pieces from their own closets — the jacket that never fit, the shoes worn once, pieces you can’t return. Everyone enters with one piece and trades into something they will actually use.
          </p>
          <p>Be the first: schedule a Drop above and neighbors can enter with a piece.</p>
        </div>
      )}

      {live.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionTitle><span className="flex items-center gap-2"><LiveDot /> Chain running · {live.length}</span></SectionTitle>
          <ul className="flex flex-col gap-3 px-4">{live.map((d) => <li key={d.id}><DropCard d={d} floor={floor} onChange={onChange} onNeedVerify={onNeedVerify} onNeedJoin={onNeedJoin} /></li>)}</ul>
        </section>
      )}
      {upcoming.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionTitle>Upcoming &amp; open for entry · {upcoming.length}</SectionTitle>
          <ul className="flex flex-col gap-3 px-4">{upcoming.map((d) => <li key={d.id}><DropCard d={d} floor={floor} onChange={onChange} onNeedVerify={onNeedVerify} onNeedJoin={onNeedJoin} /></li>)}</ul>
        </section>
      )}
      {closed.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionTitle>Closing records · {closed.length}</SectionTitle>
          <ul className="flex flex-col gap-3 px-4">{closed.map((d) => <li key={d.id}><DropCard d={d} floor={floor} onChange={onChange} onNeedVerify={onNeedVerify} onNeedJoin={onNeedJoin} /></li>)}</ul>
        </section>
      )}
      {floor.drops.length === 0 && <Empty>Nothing is dropping yet. The first Drop you schedule shows up here for every trader.</Empty>}
    </div>
  )
}

function HostForm({ me, onDone }: { me: NonNullable<FloorPayload['me']>; onDone: () => void }) {
  const [type, setType] = useState<'sample-sale' | 'drop'>('sample-sale')
  const [when, setWhen] = useState<'now' | '1h' | '3h' | 'tomorrow' | 'custom'>('1h')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function submit(form: HTMLFormElement) {
    setError(null)
    setPending(true)
    const fd = Object.fromEntries(new FormData(form)) as Record<string, string>
    let opensAt: string | undefined
    const now = Date.now()
    if (when === '1h') opensAt = new Date(now + 3_600_000).toISOString()
    else if (when === '3h') opensAt = new Date(now + 3 * 3_600_000).toISOString()
    else if (when === 'tomorrow') {
      const t = new Date()
      t.setDate(t.getDate() + 1)
      t.setHours(10, 0, 0, 0)
      opensAt = t.toISOString()
    } else if (when === 'custom') {
      const ms = fd.opensAt ? new Date(fd.opensAt).getTime() : NaN
      opensAt = Number.isNaN(ms) ? undefined : new Date(ms).toISOString()
    }
    try {
      await send('/api/drops', 'POST', {
        title: fd.title,
        type,
        category: type === 'sample-sale' ? 'clothing' : fd.category || 'any',
        neighborhood: fd.neighborhood,
        instant: when === 'now',
        opensAt,
        note: fd.note,
      })
      onDone()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not schedule the drop')
    } finally {
      setPending(false)
    }
  }

  return (
    <form
      className="flex flex-col gap-3 rounded-xl border border-offer/30 bg-card p-4"
      aria-label="Schedule a drop"
      onSubmit={(e) => {
        e.preventDefault()
        void submit(e.currentTarget)
      }}
    >
      <Field label="Drop name">
        <input name="title" required maxLength={60} placeholder="Brooklyn Sample-Sale Drop" className={inputClass} />
      </Field>
      <Field label="Type">
        <select name="type" value={type} onChange={(e) => setType(e.target.value as 'sample-sale' | 'drop')} className={inputClass}>
          <option value="sample-sale">Sample-Sale Drop · clothing first</option>
          <option value="drop">Drop · any theme (denim, lamps, sneakers…)</option>
        </select>
      </Field>
      {type === 'drop' ? (
        <Field label="Theme / category">
          <select name="category" defaultValue="any" className={inputClass}>
            <option value="any">Any category</option>
            {CATEGORIES.filter((c) => c.id !== 'trading-places').map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
      ) : (
        <p className="text-sm text-muted-foreground">Theme: <span className="text-foreground">Clothing / Fashion</span> — brand, size, fit notes and condition ride every piece’s Tag.</p>
      )}
      <Field label="Where">
        <select name="neighborhood" defaultValue={me.neighborhood} className={inputClass}>
          <option value="floor">Whole floor — all NYC &amp; Long Island</option>
          <AreaOptions />
        </select>
      </Field>
      <Field label="When does it open?">
        <select value={when} onChange={(e) => setWhen(e.target.value as typeof when)} className={inputClass} aria-label="When does it open?">
          <option value="now">Open right now (instant drop)</option>
          <option value="1h">In 1 hour</option>
          <option value="3h">In 3 hours</option>
          <option value="tomorrow">Tomorrow at 10:00 AM</option>
          <option value="custom">Pick a date and time</option>
        </select>
      </Field>
      {when === 'custom' && (
        <Field label="Opening time">
          <input name="opensAt" type="datetime-local" required className={inputClass} />
        </Field>
      )}
      <Field label="Host note (optional)" hint="Venue, area, what you are bringing — no prices, nothing is sold.">
        <input name="note" maxLength={200} placeholder="Showroom sample pieces, 3rd Ave" className={inputClass} />
      </Field>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <button type="submit" disabled={pending} className="min-h-12 rounded-lg bg-offer font-semibold text-offer-foreground disabled:opacity-50">
        {pending ? 'Scheduling…' : 'Schedule the drop'}
      </button>
    </form>
  )
}

function DropCard({
  d, floor, onChange, onNeedVerify, onNeedJoin,
}: {
  d: DropView
  floor: FloorPayload
  onChange: () => void
  onNeedVerify: () => void
  onNeedJoin: () => void
}) {
  const me = floor.me
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [entering, setEntering] = useState(false)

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
      await send('/api/drops/' + d.id, 'POST', body)
      setEntering(false)
      onChange()
    } catch (e) {
      setError(e instanceof Error ? (e.name === 'NotAllowedError' ? 'The passkey step was cancelled — try again.' : e.message) : 'Could not update')
    } finally {
      setBusy(false)
    }
  }

  async function roll(nextId: string, itemId: string) {
    setBusy(true)
    setError(null)
    try {
      await send('/api/drops/' + nextId, 'POST', { action: 'enter', itemId })
      onChange()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not roll the piece forward')
    } finally {
      setBusy(false)
    }
  }

  const sample = d.type === 'sample-sale'
  const canEnter = d.status === 'upcoming' && !d.myEntry
  const activeCount = d.entries.filter((e) => e.status === 'in').length

  return (
    <article className={cn('flex flex-col gap-3 rounded-xl border bg-card p-4', d.status === 'open' ? 'border-live/50' : d.status === 'upcoming' ? 'border-offer/40' : 'border-border')}>
      <header className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1">
          <p className={cn('text-xs font-semibold uppercase tracking-widest', sample ? 'text-offer' : 'text-value')}>{sample ? 'Sample-Sale Drop' : 'Drop'}</p>
          <h3 className="text-pretty break-words text-base font-semibold leading-snug">{d.title}</h3>
          <p className="text-xs text-muted-foreground">
            {hoodName(d.neighborhood)} · {catName(d.category)}
          </p>
          <p className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs text-muted-foreground"><Avatar trader={d.host} size={22} /> <span className="min-w-0 break-words">host {d.host.name}</span> <PerkBadge tier={d.host.consistencyTier} /> <TraderItemsDropdown trader={d.host} /></p>
        </div>
        <span className={cn('shrink-0 rounded-full px-2 py-1 text-xs font-medium', d.status === 'open' ? 'bg-live/15 text-live' : d.status === 'upcoming' ? 'bg-offer/15 text-offer' : 'bg-secondary text-muted-foreground')}>
          {d.status === 'open' ? (d.phase === 'handoff' ? 'Handoff' : 'Chain running') : d.status === 'upcoming' ? (d.due ? 'Waiting for a 2nd trader' : 'Upcoming') : 'Closed'}
        </span>
      </header>
      {d.note && <p className="break-words text-sm text-muted-foreground">{d.note}</p>}
      <p className="text-sm">
        {d.status === 'closed' && d.closedAt ? <>Closed {whenLabel(d.closedAt)}</> : d.instant && d.status === 'upcoming' && d.due ? <>Opens as soon as two traders are in</> : <>Opens <span className="font-medium text-value">{whenLabel(d.opensAt)}</span></>}
        {' · '}
        <span className="font-mono text-value">{activeCount}</span> entered
      </p>
      {d.status === 'upcoming' && d.due && <p className="text-xs text-muted-foreground">The opening time has passed — the chain runs the moment a second trader enters.</p>}

      {d.myLink && <LinkCard d={d} link={d.myLink} floor={floor} busy={busy} act={act} />}

      {d.chain.length > 0 && (
        <div className="flex flex-col gap-1 rounded-lg bg-surface p-3 text-sm">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Beck’s chain · {d.chain.length} links · run {d.chainRun}</p>
          <ol className="flex flex-col gap-1">
            {d.chain.map((c) => (
              <li key={c.trader.id} className="break-words text-xs">
                <Avatar trader={c.trader} size={18} className="mr-1 align-middle" /><span className="font-medium">{c.trader.name}</span> <TraderItemsDropdown trader={c.trader} /> gives <span className="text-offer">{c.give}</span>, gets <span className="text-live">{c.get}</span>{' '}
                <span className={c.handoffDone ? 'text-live' : c.accepted ? 'text-live' : 'text-muted-foreground'}>{c.handoffDone ? '· traded ✓' : c.accepted ? '· accepted ✓' : '· waiting'}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
      {d.status !== 'closed' && !d.hostIsMe && <QueueStrip scope="drop" targetId={d.id} label="Evenzo Digital Queue · Handoff Line" offerable={false} />}
      {d.status !== 'closed' && d.hostIsMe && <QueueStrip scope="drop" targetId={d.id} label="Evenzo Digital Queue · Handoff Line" canJoin={false} />}
      {d.reroutes.length > 0 && (
        <ul className="flex flex-col gap-1 rounded-lg border border-value/30 bg-value/5 p-3 text-xs">
          {d.reroutes.map((r, i) => (
            <li key={i} className="break-words"><span className="font-semibold text-value">Beck rerouted · {clock(r.at)}</span> — {r.text}</li>
          ))}
        </ul>
      )}

      {d.status !== 'closed' && d.entries.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Who is in · the app is the line · Founding Traders first</p>
          <ol className="flex flex-col gap-2">
            {d.entries.map((e) => <EntryRow key={e.place + e.trader.id} e={e} sample={sample} />)}
          </ol>
        </div>
      )}
      {d.status === 'upcoming' && d.entries.length === 0 && <p className="text-sm text-muted-foreground">Nobody is in yet. Your piece makes you Entry #1.</p>}

      {d.record && <RecordPanel d={d} busy={busy} roll={roll} />}

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

      {canEnter && (
        !me ? (
          <button type="button" onClick={onNeedJoin} className="min-h-12 rounded-lg bg-live font-semibold text-live-foreground">Get my Tag to enter</button>
        ) : !me.tagVerified ? (
          <button type="button" onClick={onNeedVerify} className="min-h-12 rounded-lg bg-live font-semibold text-live-foreground">Verify my Tag to enter</button>
        ) : entering ? (
          <EnterPanel d={d} floor={floor} busy={busy} onCancel={() => setEntering(false)} act={act} />
        ) : (
          <button type="button" onClick={() => setEntering(true)} className="min-h-12 rounded-lg bg-offer font-semibold text-offer-foreground">Enter with a piece</button>
        )
      )}
      {d.status === 'upcoming' && d.myEntry && (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-live">You are in — Entry #{d.myEntry.place} · {clock(d.myEntry.enteredAt)}. Your piece is held for this drop.</p>
          <button type="button" disabled={busy} onClick={() => act({ action: 'withdraw' })} className="min-h-11 rounded-lg border border-border text-sm text-muted-foreground disabled:opacity-50">Withdraw my piece</button>
        </div>
      )}
      {d.hostIsMe && d.status !== 'closed' && (
        <div className="grid grid-cols-1 gap-2 border-t border-border pt-3">
          {d.canOpenNow && <button type="button" disabled={busy} onClick={() => act({ action: 'open_now' })} className="min-h-12 rounded-lg bg-live font-semibold text-live-foreground disabled:opacity-50">Open Drop Now</button>}
          {d.status === 'upcoming' && !d.canOpenNow && <p className="text-xs text-muted-foreground">Open Drop Now unlocks once two traders have entered.</p>}
          <button type="button" disabled={busy} onClick={() => act({ action: 'close' })} className="min-h-11 rounded-lg border border-border text-sm text-muted-foreground disabled:opacity-50">{d.status === 'upcoming' ? 'Call off this drop' : 'Close the drop'}</button>
        </div>
      )}
    </article>
  )
}

function EntryRow({ e, sample }: { e: DropEntryView; sample: boolean }) {
  return (
    <li className={cn('flex flex-col gap-2 rounded-lg border bg-surface p-3', e.mine ? 'border-offer/50' : 'border-border', e.status !== 'in' && 'opacity-60')}>
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="flex min-w-0 flex-col gap-1"><span className="font-mono text-value">Entry #{e.place} · {clock(e.enteredAt)}</span>{e.trader.foundingNumber ? <span data-testid="founding-first-entry" className="text-xs font-semibold text-[#FFC53D]">Founding Trader · First Entry</span> : null}</span>
        <span className="flex min-w-0 flex-wrap items-center justify-end gap-1.5 text-xs text-muted-foreground"><Avatar trader={e.trader} size={24} /><span className="truncate">{e.mine ? 'You' : e.trader.name}{e.trader.tagVerified ? ' ✓' : ''}</span><PerkBadge tier={e.trader.consistencyTier} />{e.mine ? <FoundingBadge num={e.trader.foundingNumber} /> : <TraderItemsDropdown trader={e.trader} />}</span>
      </div>
      <div className="flex gap-3">
        {e.item.photoId && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={'/api/photos/' + e.item.photoId} alt={e.item.title} loading="lazy" className="size-16 shrink-0 rounded-md object-cover" />
        )}
        <div className="min-w-0 flex-1">
          <p className="break-words text-sm font-semibold">{e.item.title}</p>
          <p className="text-xs text-muted-foreground">value ref <span className="font-mono text-value">{e.item.valueRef}</span>{e.status !== 'in' ? ' · ' + (e.status === 'passed' ? 'passed' : 'stalled') : ''}</p>
          {e.item.story && <p data-testid="item-story-snippet" className="mt-1 line-clamp-3 break-words text-sm text-soft"><span className="font-semibold text-foreground">Story: </span>{e.item.story}</p>}
        </div>
      </div>
      {sample || e.item.fitNotes || e.item.category === 'clothing' ? <PieceFacts item={e.item} compact /> : null}
    </li>
  )
}

function EnterPanel({
  d, floor, busy, onCancel, act,
}: {
  d: DropView
  floor: FloorPayload
  busy: boolean
  onCancel: () => void
  act: (body: Record<string, unknown>) => Promise<void>
}) {
  const mine = floor.myItems.filter((i) => i.status === 'available' && !i.inDrop && !!i.photoId)
  const [mode, setMode] = useState<'pick' | 'new'>(mine.length ? 'pick' : 'new')
  const [pick, setPick] = useState<string | null>(null)
  const [photoId, setPhotoId] = useState<string | null>(null)
  const [photoMissing, setPhotoMissing] = useState(false)
  const [story, setStory] = useState('')
  const [storyShown, setStoryShown] = useState(false)
  const [mySize, setMySize] = useState('')
  const [newTitle, setNewTitle] = useState('')
  const [brand, setBrand] = useState('')
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const vr = useValueRef()
  const [confirmed, setConfirmed] = useState(false)
  const [expiresOn, setExpiresOn] = useState('')
  const [legalOk, setLegalOk] = useState(false)
  const [legalMissing, setLegalMissing] = useState(false)
  const { guideline, categoryId, newOnly } = useTitleGuideline(newTitle, d.category)
  const [condition, setCondition] = useState('Lightly Used')
  const [error, setError] = useState<string | null>(null)
  const sample = d.type === 'sample-sale'

  function submitNew(form: HTMLFormElement) {
    setError(null)
    if (!photoId || descriptionProblem(story, { title: newTitle, category: (categoryId || (d.category !== 'any' ? d.category : '')) })) {
      if (!photoId) setPhotoMissing(true)
      if (descriptionProblem(story, { title: newTitle, category: (categoryId || (d.category !== 'any' ? d.category : '')) })) setStoryShown(true)
      return setError(!photoId ? 'Add a photo of your item before posting.' : (descriptionProblem(story, { title: newTitle, category: (categoryId || (d.category !== 'any' ? d.category : '')) }) ?? ''))
    }
    const fd = Object.fromEntries(new FormData(form)) as Record<string, string>
    if (!legalOk) { setLegalMissing(true); return setError(LEGAL_ERROR) }
    if (guideline) {
      if (!confirmed) return setError('Confirm the guidelines first.')
      if (guideline.expiry === 'required' && !expiresOn) return setError('Enter the Expiration / Best-By date — it must be today or later.')
      const bad = expiresOn ? expiryProblem(expiresOn) : null
      if (bad) return setError(bad)
    }
    void act({ action: 'enter', mySize, piece: { ...fd, guidelineConfirmed: !!guideline && confirmed, expiresOn: guideline && expiresOn ? expiresOn : undefined, story, valueRef: Number(fd.valueRef), photoId, legalGuidelinesAccepted: true } })
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-offer/40 bg-background p-3" aria-label="Enter with a piece">
      <p className="text-sm font-semibold">Enter with one piece — no piece, no entry</p>
      <div role="tablist" aria-label="Which piece" className="grid grid-cols-2 gap-1 rounded-lg bg-secondary p-1">
        <button type="button" role="tab" aria-selected={mode === 'pick'} onClick={() => setMode('pick')} className={cn('min-h-11 rounded-md px-2 text-xs font-medium', mode === 'pick' ? 'bg-offer text-offer-foreground' : 'text-muted-foreground')}>From my floor ({mine.length})</button>
        <button type="button" role="tab" aria-selected={mode === 'new'} onClick={() => setMode('new')} className={cn('min-h-11 rounded-md px-2 text-xs font-medium', mode === 'new' ? 'bg-offer text-offer-foreground' : 'text-muted-foreground')}>List a new piece</button>
      </div>
      {sample && (
        <Field label="Your size (optional)" hint="Beck checks the piece you get against it and shows you the fit plainly first.">
          <input value={mySize} onChange={(e) => setMySize(e.target.value)} maxLength={40} placeholder="M, 32, 9…" className={inputClass} aria-label="Your size" />
        </Field>
      )}
      {mode === 'pick' ? (
        <>
          {mine.length === 0 ? (
            <p className="text-sm text-muted-foreground">You have no free pieces with a Product Tag yet — list a new one.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {mine.map((i: ItemTag) => (
                <li key={i.id}>
                  <label className={cn('flex min-h-12 cursor-pointer flex-col gap-2 rounded-lg border p-3', pick === i.id ? 'border-offer bg-offer/10' : 'border-border')}>
                    <span className="flex items-center gap-2 text-sm font-medium">
                      <input type="radio" name={'piece-' + d.id} checked={pick === i.id} onChange={() => setPick(i.id)} className="size-4" />
                      <span className="break-words">{i.title}</span>
                    </span>
                    <span className="break-words text-xs text-muted-foreground">{[i.brand, i.size, i.fitNotes, i.condition].filter(Boolean).join(' · ')}</span>
                  </label>
                </li>
              ))}
            </ul>
          )}
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <button type="button" disabled={busy || !pick} onClick={() => (pick ? void act({ action: 'enter', itemId: pick, mySize }) : setError('Pick a piece'))} className="min-h-12 rounded-lg bg-offer font-semibold text-offer-foreground disabled:opacity-50">Enter the drop</button>
        </>
      ) : (
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            submitNew(e.currentTarget)
          }}
        >
          <div className="flex flex-col gap-1.5">
            <CameraCapture purpose="listing" required missing={photoMissing} label="Take photo" onCaptured={(id, prev) => { setPhotoId(id); setPhotoPreview(prev); setPhotoMissing(false) }} />
          </div>
          <ValueGuideStrip title={newTitle} brand={brand} category={categoryId || (d.category !== 'any' ? d.category : '')} condition={newOnly ? 'New' : condition} story={story} photo={photoPreview} valueRef={vr} baseline={floor.valueRead.baselines.categories[categoryId || (d.category !== 'any' ? d.category : '')]} />
          <Field label="What is it?"><input name="title" required maxLength={60} value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Wool overcoat" className={inputClass} /></Field>
          {guideline && <GuidelineBox guideline={guideline} categoryId={categoryId} confirmed={confirmed} onConfirm={setConfirmed} expiresOn={expiresOn} onExpires={setExpiresOn} />}
          <BrandField category={categoryId || (d.category !== 'any' ? d.category : 'clothing')} label="Brand / Maker" value={brand} onChange={setBrand} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Size"><input name="size" maxLength={40} placeholder="M" className={inputClass} /></Field>
            <div className="col-span-2"><ConditionField value={condition} onChange={setCondition} newOnly={newOnly} compact /></div>
          </div>
          <Field label="Fit notes"><input name="fitNotes" maxLength={160} placeholder="Runs small, roomy shoulders" className={inputClass} /></Field>
          <Field label="Value ref" hint="For tallying only — nothing is sold."><input name="valueRef" type="number" inputMode="numeric" required min={1} max={100000} step={1} placeholder="40" value={vr.value} onChange={(e) => vr.type(e.target.value)} className={inputClass} /></Field>
          <StoryField value={story} onChange={setStory} showError={storyShown} title={newTitle} category={(categoryId || (d.category !== 'any' ? d.category : ''))} />
          <LegalComplianceField categoryId={categoryId || (d.category !== 'any' ? d.category : '')} checked={legalOk} onChange={(v) => { setLegalOk(v); if (v) setLegalMissing(false) }} missing={legalMissing} />
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <button type="submit" disabled={busy} className="min-h-12 rounded-lg bg-offer font-semibold text-offer-foreground disabled:opacity-50">{busy ? 'Entering…' : 'List it and enter the drop'}</button>
        </form>
      )}
      <button type="button" onClick={onCancel} className="min-h-11 rounded-lg border border-border text-sm text-muted-foreground">Cancel</button>
    </div>
  )
}

function LinkCard({ d, link, floor, busy, act }: { d: DropView; link: DropLinkView; floor: FloorPayload; busy: boolean; act: (b: Record<string, unknown>) => Promise<void> }) {
  const accepting = d.phase === 'accepting'
  const waiting = d.chain.filter((c) => !c.accepted).length
  const fitTone = link.fit.status === 'match' ? 'text-live' : link.fit.status === 'mismatch' ? 'text-offer' : link.fit.status === 'unknown' ? 'text-value' : 'text-muted-foreground'
  return (
    <section className="flex flex-col gap-3 rounded-xl border-2 border-live/60 bg-live/5 p-3" aria-label="Your Link in the Chain">
      <p className="text-xs font-semibold uppercase tracking-widest text-live">Your Link in the Chain · Becka</p>
      {link.changed && accepting && <p className="rounded-lg bg-value/10 p-2 text-xs text-value">Beck rerouted the chain — your link changed. Read it again before you accept.</p>}
      <div className="grid grid-cols-1 gap-2">
        <div className="rounded-lg bg-offer/10 p-3">
          <p className="text-xs uppercase tracking-wider text-offer">You give</p>
          <p className="break-words text-sm font-semibold">{link.give.title}</p>
          <p className="break-words text-xs text-muted-foreground">to {link.to.name}</p>
        </div>
        <div className="flex flex-col gap-2 rounded-lg bg-live/10 p-3">
          <p className="text-xs uppercase tracking-wider text-live">You get</p>
          <p className="break-words text-sm font-semibold">{link.get.title}</p>
          <p className="break-words text-xs text-muted-foreground">from {link.from.name}</p>
          <PieceFacts item={link.get} />
        </div>
      </div>
      <p className="text-sm">Beck’s balance on this link: <span className="font-mono text-value">{link.balance}%</span> of value refs</p>
      {d.type === 'sample-sale' && <p className={cn('break-words text-sm', fitTone)} data-testid="fit-line">{link.fit.text}</p>}
      <DropReal floor={floor} dropId={d.id} mode={d.type === 'sample-sale' ? 'sample-sale' : 'drop'} />
      {accepting && (
        <>
          {link.accepted ? (
            <p className="text-sm text-live">You accepted — waiting on {waiting} other trader{waiting === 1 ? '' : 's'}.{d.acceptBy ? ' Window ends ' + clock(d.acceptBy) + '.' : ''}</p>
          ) : (
            <>
              {d.acceptBy && <p className="text-xs text-muted-foreground">Accept by {clock(d.acceptBy)} — a stalled link gets rerouted around so the drop never freezes.</p>}
              <div className="grid grid-cols-2 gap-2">
                <button type="button" disabled={busy} onClick={() => act({ action: 'accept' })} className="min-h-12 rounded-lg bg-live font-semibold text-live-foreground disabled:opacity-50">Accept my link</button>
                <button type="button" disabled={busy} onClick={() => act({ action: 'pass' })} className="min-h-12 rounded-lg border border-border text-sm disabled:opacity-50">Pass / Stall</button>
              </div>
            </>
          )}
        </>
      )}
      {d.phase === 'handoff' && <Handoff link={link} busy={busy} act={act} />}
    </section>
  )
}

function Handoff({ link, busy, act }: { link: DropLinkView; busy: boolean; act: (b: Record<string, unknown>) => Promise<void> }) {
  const out = link.outEdge
  const inn = link.inEdge
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-live/30 bg-background p-3">
      <p className="text-xs font-semibold uppercase tracking-widest text-live">Handoff · fresh photos</p>
      {out && (
        <div className="flex flex-col gap-2">
          <p className="break-words text-sm">Hand over <span className="font-medium text-offer">{out.itemTitle}</span> to {out.receiver.name}</p>
          {out.done ? (
            <p className="text-sm text-live">Handed over — {out.receiver.name} confirmed it.</p>
          ) : out.photoId ? (
            <p className="text-sm text-muted-foreground">Your handoff photo is in — waiting on {out.receiver.name} to confirm.</p>
          ) : (
            <CameraCapture purpose="swap" label={'Photo ' + out.itemTitle + ' for the handoff'} onCaptured={(photoId) => void act({ action: 'handoff_photo', itemId: out.itemId, photoId })} />
          )}
        </div>
      )}
      {inn && (
        <div className="flex flex-col gap-2">
          <p className="break-words text-sm">Receive <span className="font-medium text-live">{inn.itemTitle}</span> from {inn.giver.name}</p>
          {inn.done ? (
            <p className="text-sm text-live">Received — it is yours now, with its trade history.</p>
          ) : !inn.photoId ? (
            <p className="text-sm text-muted-foreground">Waiting on {inn.giver.name}’s fresh handoff photo.</p>
          ) : (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={'/api/photos/' + inn.photoId} alt="Their handoff photo" className="aspect-[4/3] w-full rounded-md object-cover" />
              <p className="text-xs text-muted-foreground">Matches the listing photo <span className="font-mono text-value">{inn.score ?? 0}%</span></p>
              <button type="button" disabled={busy} onClick={() => act({ action: 'handoff_confirm', itemId: inn.itemId, override: (inn.score ?? 0) < 60 ? true : undefined })} className="min-h-12 rounded-lg bg-live font-semibold text-live-foreground disabled:opacity-50">It matches — confirm</button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

function RecordPanel({ d, busy, roll }: { d: DropView; busy: boolean; roll: (nextId: string, itemId: string) => Promise<void> }) {
  const r = d.record!
  const gave = r.moved.filter((m) => m.mineGave)
  const got = r.moved.filter((m) => m.mineGot)
  const mineRolled = r.rolled.filter((x) => x.mine)
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-value/40 bg-value/5 p-3" aria-label="Drop Closing Record">
      <p className="text-xs font-semibold uppercase tracking-widest text-value">Drop Closing Record</p>
      <p className="text-sm">The chain ran <span className="font-mono text-value">{r.chainLength}</span> link{r.chainLength === 1 ? '' : 's'} · <span className="font-mono text-live">{r.completedLinks}</span> completed in full</p>
      <p className="break-words text-xs text-muted-foreground">{r.note}</p>
      {(gave.length > 0 || got.length > 0) && (
        <div className="grid grid-cols-1 gap-2 text-sm">
          {gave.map((m) => <p key={'g' + m.pieceTitle} className="break-words rounded-lg bg-offer/10 p-2">You gave <span className="font-semibold text-offer">{m.pieceTitle}</span> to {m.toName}</p>)}
          {got.map((m) => <p key={'r' + m.pieceTitle} className="break-words rounded-lg bg-live/10 p-2">You got <span className="font-semibold text-live">{m.pieceTitle}</span> from {m.fromName}</p>)}
        </div>
      )}
      <div className="flex flex-col gap-2 rounded-lg bg-surface p-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{d.hostIsMe ? 'Your summary · ' : ''}What moved vs. what rolled</p>
        <p className="text-sm"><span className="font-mono text-live">{r.moved.length}</span> moved · <span className="font-mono text-offer">{r.rolled.length}</span> rolled back</p>
        {r.moved.map((m) => <p key={'m' + m.pieceTitle} className="break-words text-xs">Moved: <span className="text-live">{m.pieceTitle}</span> · {m.fromName} → {m.toName}</p>)}
        {r.rolled.map((x) => <p key={'o' + x.itemId} className="break-words text-xs">Rolled: <span className="text-offer">{x.pieceTitle}</span> · back on {x.mine ? 'your' : x.ownerName + '’s'} floor list · {x.why}</p>)}
      </div>
      {mineRolled.map((x) => (
        <div key={x.itemId} className="flex flex-col gap-2 rounded-lg border border-border p-3">
          <p className="break-words text-sm"><span className="font-medium">{x.pieceTitle}</span> is back on your floor list — never stranded.</p>
          {x.canRoll && d.nextDrop ? (
            <button type="button" disabled={busy} onClick={() => void roll(d.nextDrop!.id, x.itemId)} className="min-h-12 rounded-lg bg-offer font-semibold text-offer-foreground disabled:opacity-50">Roll into next drop · {d.nextDrop.title}</button>
          ) : (
            <p className="text-xs text-muted-foreground">No matching drop is open for entry right now.</p>
          )}
        </div>
      ))}
      <p className="text-xs text-muted-foreground">{d.closedAt ? timeAgo(d.closedAt) : ''}</p>
    </section>
  )
}

