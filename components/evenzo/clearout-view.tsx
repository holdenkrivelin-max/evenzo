'use client'

import { TraderItemsDropdown } from './trader-items-dropdown'
import { BrandField } from './brand-field'
import { useState } from 'react'
import { expiryProblem, getCategory, getMicro, getNeighborhood, type CategoryId, type MicroId } from '@/lib/catalog'
import { meetLabel, send, timeAgo } from '@/lib/floor-client'
import type { ClearOutView as CO, FloorPayload, ItemTag, LotView } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Field, LiveDot, SectionTitle, inputClass } from './bits'
import { Avatar, PerkBadge } from './avatar'
import { Empty } from './floor-view'
import { CameraCapture } from './camera'
import { ValueGuideStrip, useValueRef } from './value-guide-strip'
import { StoryField } from './story-field'
import { GuidelineBox } from './guideline-box'
import { useTitleGuideline } from './title-guideline'
import { ConditionField } from './condition-field'
import { descriptionProblem } from '@/lib/item-description'
import { LEGAL_ERROR } from '@/lib/legal-guidelines'
import { LegalComplianceField } from './legal-compliance-field'
import { startAuthentication } from '@simplewebauthn/browser'

const deadlineLabel = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric' })

export function ClearOutView({
  floor,
  onChange,
  onOffer,
  onNeedJoin,
  onNeedVerify,
  busyId,
}: {
  floor: FloorPayload
  onChange: () => void
  onOffer: (item: ItemTag) => void
  onNeedJoin: () => void
  onNeedVerify: () => void
  busyId: string | null
}) {
  const me = floor.me
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const canOffer = floor.myItems.some((i) => i.status === 'available')

  async function create(form: HTMLFormElement) {
    setError(null)
    setPending(true)
    try {
      await send('/api/clearouts', 'POST', Object.fromEntries(new FormData(form)))
      form.reset()
      onChange()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not start the clear-out')
    } finally {
      setPending(false)
    }
  }

  const mine = floor.clearouts.filter((c) => c.mine)
  const others = floor.clearouts.filter((c) => !c.mine)

  return (
    <div className="flex flex-col gap-6 py-4">
      <section className="flex flex-col gap-2 px-4">
        <h2 className="text-xl font-bold">Clear-Out Mode</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Not one item — the whole room. Post a room, floor, or space as one clear-out. Every piece gets its own Digital Product Tag. Traders can take pieces one by one, or one trader can take the whole lot.
        </p>
        <p className="text-xs text-muted-foreground">
          {floor.clearoutStats.completed === 0
            ? 'No clear-out has run to completion yet — counts fill from real clear-outs only.'
            : `${floor.clearoutStats.completed} clear-out${floor.clearoutStats.completed === 1 ? '' : 's'} completed · ${floor.clearoutStats.piecesTraded} pieces traded out of clear-outs`}
        </p>
      </section>

      {!me ? (
        <div className="px-4"><button type="button" onClick={onNeedJoin} className="min-h-12 w-full rounded-lg bg-live font-semibold text-live-foreground">Get my Tag to start a clear-out</button></div>
      ) : !me.tagVerified ? (
        <div className="px-4"><button type="button" onClick={onNeedVerify} className="min-h-12 w-full rounded-lg bg-live font-semibold text-live-foreground">Verify my Tag to start a clear-out</button></div>
      ) : (
        <form
          className="mx-4 flex flex-col gap-3 rounded-xl border border-offer/30 bg-card p-4"
          onSubmit={(e) => {
            e.preventDefault()
            void create(e.currentTarget)
          }}
        >
          <Field label="What are you clearing?">
            <input name="title" required maxLength={60} placeholder="Living room before the move" className={inputClass} />
          </Field>
          <Field label="Cleared by (optional deadline)" hint="Deadline clear-outs show first on the floor.">
            <input name="deadline" type="date" className={inputClass} />
          </Field>
          <Field label="Note (optional)">
            <input name="note" maxLength={200} placeholder="Office floor clear-out, everything goes" className={inputClass} />
          </Field>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <button type="submit" disabled={pending} className="min-h-12 rounded-lg bg-offer font-semibold text-offer-foreground disabled:opacity-50">
            {pending ? 'Starting…' : 'Start a clear-out'}
          </button>
        </form>
      )}

      {mine.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionTitle>Your clear-outs · {mine.length}</SectionTitle>
          <ul className="flex flex-col gap-3 px-4">
            {mine.map((c) => (
              <li key={c.id}><ClearOutCard c={c} floor={floor} onChange={onChange} onOffer={onOffer} canOffer={canOffer} busyId={busyId} onNeedVerify={onNeedVerify} onNeedJoin={onNeedJoin} /></li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <SectionTitle>Clear-outs on the floor · {others.length}</SectionTitle>
        {others.length === 0 ? (
          <Empty>No clear-outs from other traders yet.</Empty>
        ) : (
          <ul className="flex flex-col gap-3 px-4">
            {others.map((c) => (
              <li key={c.id}><ClearOutCard c={c} floor={floor} onChange={onChange} onOffer={onOffer} canOffer={canOffer} busyId={busyId} onNeedVerify={onNeedVerify} onNeedJoin={onNeedJoin} /></li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

function Counter({ c }: { c: CO }) {
  const pct = c.total ? Math.round((c.traded / c.total) * 100) : 0
  return (
    <div className="flex flex-col gap-1">
      <p className={cn('text-sm font-semibold', c.status === 'complete' ? 'text-live' : 'text-foreground')} aria-live="polite">
        {c.status === 'complete' ? `COMPLETE — ${c.total} of ${c.total} pieces traded, nothing wasted` : `Room clearing — ${c.traded} of ${c.total} pieces traded`}
      </p>
      <div className="h-2 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className={cn('h-full', c.status === 'complete' ? 'bg-live' : 'bg-value')} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

function ClearOutCard({
  c, floor, onChange, onOffer, canOffer, busyId, onNeedVerify, onNeedJoin,
}: {
  c: CO
  floor: FloorPayload
  onChange: () => void
  onOffer: (item: ItemTag) => void
  canOffer: boolean
  busyId: string | null
  onNeedVerify: () => void
  onNeedJoin: () => void
}) {
  const [open, setOpen] = useState(c.mine)
  const me = floor.me
  return (
    <article className={cn('flex flex-col gap-3 rounded-xl border bg-card p-4', c.status === 'complete' ? 'border-live/50' : c.deadline ? 'border-value/40' : 'border-border')}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">Clear-out · <Avatar trader={c.owner} size={24} /> <span>{c.owner.name}</span> <PerkBadge tier={c.owner.consistencyTier} /> <TraderItemsDropdown trader={c.owner} /> · {getNeighborhood(c.owner.neighborhood)?.name}{c.distanceMi > 0 ? ` · ${c.distanceMi} mi` : ''} · {timeAgo(c.createdAt, floor.serverTime)}</p>
          <h3 className="text-pretty text-base font-semibold">{c.title}</h3>
          {c.note && <p className="text-sm text-muted-foreground">{c.note}</p>}
        </div>
        {c.deadline && c.status === 'open' && (
          <span className="shrink-0 rounded-full bg-value/15 px-2 py-1 text-xs font-medium text-value">Cleared by {deadlineLabel(c.deadline)}</span>
        )}
      </div>
      <Counter c={c} />
      <button type="button" onClick={() => setOpen(!open)} className="inline-flex min-h-11 items-center self-start text-sm text-live underline">
        {open ? 'Hide pieces' : `See the ${c.total} piece${c.total === 1 ? '' : 's'}`}
      </button>
      {open && (
        <ul className="flex flex-col gap-2">
          {c.pieces.length === 0 && <li className="text-sm text-muted-foreground">{c.mine ? 'Add the pieces below — each gets a fresh photo and its own Product Tag.' : 'No pieces added yet.'}</li>}
          {c.pieces.map((p) => (
            <li key={p.id} className="flex items-center gap-3 rounded-lg bg-surface p-2">
              {p.photoId && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/api/photos/${p.photoId}`} alt="" className="size-14 shrink-0 rounded-md object-cover" />
              )}
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium">{p.title}</span>
                <span className="text-xs text-muted-foreground">{getCategory(p.category)?.name} › {getMicro(p.micro)?.name} · <span className="font-mono text-value">ref {p.valueRef}</span></span>
                {p.story && <span data-testid="item-story-snippet" className="line-clamp-2 break-words text-sm text-soft"><span className="font-semibold text-foreground">Story: </span>{p.story}</span>}
              </div>
              {p.status === 'traded' ? (
                <span className="shrink-0 text-xs text-live">Traded</span>
              ) : !c.mine && p.status === 'available' ? (
                <button
                  type="button"
                  disabled={busyId === p.id}
                  onClick={() => (!me ? onNeedJoin() : !me.tagVerified ? onNeedVerify() : onOffer(p))}
                  className="min-h-10 shrink-0 rounded-lg bg-offer px-3 text-xs font-semibold text-offer-foreground disabled:opacity-50"
                >
                  {me && canOffer ? 'Offer' : 'Offer'}
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {c.mine && c.status === 'open' && <AddPiece clearOutId={c.id} onChange={onChange} />}
      {!c.mine && c.status === 'open' && c.pieces.some((p) => p.status === 'available') && (
        <LotOfferBox c={c} floor={floor} onChange={onChange} onNeedVerify={onNeedVerify} onNeedJoin={onNeedJoin} />
      )}
    </article>
  )
}

function AddPiece({ clearOutId, onChange }: { clearOutId: string; onChange: () => void }) {
  const [photoId, setPhotoId] = useState<string | null>(null)
  const [photoMissing, setPhotoMissing] = useState(false)
  const [story, setStory] = useState('')
  const [storyShown, setStoryShown] = useState(false)
  const [pieceTitle, setPieceTitle] = useState('')
  const [brand, setBrand] = useState('')
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const vr = useValueRef()
  const [legalOk, setLegalOk] = useState(false)
  const [legalMissing, setLegalMissing] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [expiresOn, setExpiresOn] = useState('')
  const { guideline, categoryId, newOnly } = useTitleGuideline(pieceTitle)
  const [condition, setCondition] = useState('Lightly Used')
  const [camKey, setCamKey] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [added, setAdded] = useState<string | null>(null)
  async function add(form: HTMLFormElement) {
    setError(null)
    if (!photoId || descriptionProblem(story, { title: pieceTitle, category: categoryId })) {
      if (!photoId) setPhotoMissing(true)
      if (descriptionProblem(story, { title: pieceTitle, category: categoryId })) setStoryShown(true)
      return setError(!photoId ? 'Add a photo of your item before posting.' : (descriptionProblem(story, { title: pieceTitle, category: categoryId }) ?? ''))
    }
    if (!legalOk) { setLegalMissing(true); return setError(LEGAL_ERROR) }
    if (guideline) {
      if (!confirmed) return setError('Confirm the guidelines first.')
      if (guideline.expiry === 'required' && !expiresOn) return setError('Enter the Expiration / Best-By date — it must be today or later.')
      const bad = expiresOn ? expiryProblem(expiresOn) : null
      if (bad) return setError(bad)
    }
    setPending(true)
    try {
      const data = Object.fromEntries(new FormData(form))
      const r = await send<{ category: CategoryId; micro: MicroId }>(`/api/clearouts/${clearOutId}/pieces`, 'POST', { ...data, guidelineConfirmed: !!guideline && confirmed, expiresOn: guideline && expiresOn ? expiresOn : undefined, story, valueRef: Number(data.valueRef), photoId, legalGuidelinesAccepted: true })
      setAdded(`Added. Beck placed it in ${getCategory(r.category)?.name} › ${getMicro(r.micro)?.name} and built its Product Tag.`)
      form.reset()
      setPhotoId(null)
      setPhotoPreview(null)
      setBrand('')
      vr.reset()
      setPhotoMissing(false)
      setStory('')
      setStoryShown(false)
      setPieceTitle('')
      setConfirmed(false)
      setLegalOk(false)
      setLegalMissing(false)
      setExpiresOn('')
      setCamKey((k) => k + 1)
      onChange()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not add')
    } finally {
      setPending(false)
    }
  }
  return (
    <form
      className="flex flex-col gap-3 rounded-lg border border-border p-3"
      onSubmit={(e) => {
        e.preventDefault()
        void add(e.currentTarget)
      }}
    >
      <p className="text-sm font-medium">Add a piece to this clear-out</p>
      <CameraCapture key={camKey} purpose="listing" required missing={photoMissing} label="Take photo" onCaptured={(id, prev) => { setPhotoId(id); setPhotoPreview(prev); setPhotoMissing(false) }} />
      <input name="title" required maxLength={60} value={pieceTitle} onChange={(e) => setPieceTitle(e.target.value)} placeholder="Piece name — oak bookshelf" aria-label="Piece name" className={inputClass} />
      <BrandField category={categoryId} compact value={brand} onChange={setBrand} />
      <ConditionField value={condition} onChange={setCondition} newOnly={newOnly} compact />
      <ValueGuideStrip title={pieceTitle} brand={brand} category={categoryId} condition={newOnly ? 'New' : condition} story={story} photo={photoPreview} valueRef={vr} />
      <div className="grid grid-cols-1 gap-2">
        <input name="valueRef" type="number" inputMode="numeric" required min={1} max={100000} step={1} placeholder="Value ref" aria-label="Value ref" value={vr.value} onChange={(e) => vr.type(e.target.value)} className={inputClass} />
      </div>
      {guideline && <GuidelineBox guideline={guideline} categoryId={categoryId} confirmed={confirmed} onConfirm={setConfirmed} expiresOn={expiresOn} onExpires={setExpiresOn} />}
      <StoryField value={story} onChange={setStory} showError={storyShown} title={pieceTitle} category={categoryId} />
      <LegalComplianceField categoryId={categoryId} checked={legalOk} onChange={(v) => { setLegalOk(v); if (v) setLegalMissing(false) }} missing={legalMissing} />
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {added && <p role="status" className="text-sm text-live">{added}</p>}
      <button type="submit" disabled={pending} className="min-h-11 rounded-lg bg-offer text-sm font-semibold text-offer-foreground disabled:opacity-50">{pending ? 'Adding…' : 'Add piece'}</button>
    </form>
  )
}

interface LotPreview {
  pieces: { id: string; title: string; valueRef: number }[]
  offer: { id: string; title: string; valueRef: number }[]
  lotValue: number
  offerValue: number
  balance: number | null
  myAvailable: { id: string; title: string; valueRef: number }[]
}

function LotOfferBox({ c, floor, onChange, onNeedVerify, onNeedJoin }: { c: CO; floor: FloorPayload; onChange: () => void; onNeedVerify: () => void; onNeedJoin: () => void }) {
  const [preview, setPreview] = useState<LotPreview | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const me = floor.me
  async function load() {
    if (!me) return onNeedJoin()
    if (!me.tagVerified) return onNeedVerify()
    setError(null)
    const res = await fetch(`/api/clearouts/${c.id}/lot`, { cache: 'no-store' })
    const d = await res.json()
    if (!res.ok) return setError(d.error ?? 'Could not read the lot')
    setPreview(d)
  }
  async function sendLot() {
    setError(null)
    try {
      await send(`/api/clearouts/${c.id}/lot`, 'POST', { itemIds: preview?.offer.map((o) => o.id) })
      setSent(true)
      setPreview(null)
      onChange()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not send')
    }
  }
  if (sent) return <p role="status" className="text-sm text-live">Whole-lot offer sent. {c.owner.name} answers it under Offers.</p>
  return (
    <div className="flex flex-col gap-2">
      {!preview ? (
        <button type="button" onClick={load} className="min-h-12 rounded-lg border border-offer/50 text-sm font-semibold text-offer">Take the whole lot</button>
      ) : (
        <div className="flex flex-col gap-2 rounded-lg border border-value/30 bg-value/5 p-3 text-sm">
          <p className="text-xs font-semibold uppercase tracking-widest text-value">Beck balances the lot</p>
          <p>The lot: {preview.pieces.length} pieces · <span className="font-mono text-value">ref {preview.lotValue}</span></p>
          {preview.offer.length === 0 ? (
            <p className="text-muted-foreground">Put an item up with the Plus first — that is what you trade with.</p>
          ) : (
            <p>You give: {preview.offer.map((o) => o.title).join(', ')} · <span className="font-mono text-value">ref {preview.offerValue}</span>{preview.balance !== null && <> · <span className="font-mono text-value">{preview.balance}%</span> of the lot</>}</p>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button type="button" disabled={preview.offer.length === 0} onClick={sendLot} className="min-h-11 rounded-lg bg-offer text-sm font-semibold text-offer-foreground disabled:opacity-50">Send lot offer</button>
            <button type="button" onClick={() => setPreview(null)} className="min-h-11 rounded-lg border border-border text-sm">Cancel</button>
          </div>
        </div>
      )}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  )
}

export function LotCard({ lot, floor, onChange }: { lot: LotView; floor: FloorPayload; onChange: () => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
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
      await send(`/api/lots/${lot.id}`, 'PATCH', body)
      onChange()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update')
    } finally {
      setBusy(false)
    }
  }
  const give = lot.iAmOwner ? lot.pieces : lot.takerItems
  const get = lot.iAmOwner ? lot.takerItems : lot.pieces
  const inSwap = lot.status === 'accepted' && !lot.completedAt
  return (
    <article className={cn('flex flex-col gap-3 rounded-xl border bg-card p-4', lot.status === 'accepted' ? 'border-live/50' : 'border-border')}>
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="flex min-w-0 flex-wrap items-center gap-2"><Avatar trader={lot.counterpart} size={28} /><LiveDot on={lot.counterpart.online} /><span className="font-medium">{lot.counterpart.name}</span><PerkBadge tier={lot.counterpart.consistencyTier} /><TraderItemsDropdown trader={lot.counterpart} /></span>
        <span className="rounded-full bg-secondary px-2 py-1 text-xs">{lot.status === 'open' ? 'Whole lot' : lot.completedAt ? 'Lot traded' : lot.status === 'accepted' ? 'Lot swap' : 'Closed'}</span>
      </div>
      <p className="text-sm">Whole lot · <span className="font-medium">{lot.clearOutTitle}</span> · meet {meetLabel(lot.meetAt)}</p>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-lg bg-offer/10 p-3">
          <p className="text-xs uppercase tracking-wider text-offer">You give · {give.length}</p>
          {give.map((i) => <p key={i.id} className="truncate">{i.title}</p>)}
          <p className="font-mono text-xs text-value">ref {lot.iAmOwner ? lot.lotValue : lot.takerValue}</p>
        </div>
        <div className="rounded-lg bg-live/10 p-3">
          <p className="text-xs uppercase tracking-wider text-live">You get · {get.length}</p>
          {get.map((i) => <p key={i.id} className="truncate">{i.title}</p>)}
          <p className="font-mono text-xs text-value">ref {lot.iAmOwner ? lot.takerValue : lot.lotValue}</p>
        </div>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {lot.status === 'open' && lot.iAmOwner && (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" disabled={busy} onClick={() => act({ action: 'accept' })} className="min-h-12 rounded-lg bg-live font-semibold text-live-foreground disabled:opacity-50">Accept the lot</button>
          <button type="button" disabled={busy} onClick={() => act({ action: 'decline' })} className="min-h-12 rounded-lg border border-border text-sm disabled:opacity-50">Decline</button>
        </div>
      )}
      {lot.status === 'open' && !lot.iAmOwner && (
        <>
          <p className="text-sm text-muted-foreground">Waiting on {lot.counterpart.name} to answer.</p>
          <button type="button" disabled={busy} onClick={() => act({ action: 'decline' })} className="min-h-11 rounded-lg border border-border text-sm text-muted-foreground">Withdraw</button>
        </>
      )}
      {inSwap && (
        <div className="flex flex-col gap-2 rounded-lg border border-live/30 bg-live/5 p-3">
          <p className="text-xs uppercase tracking-wider text-live">Lot handoff · fresh photos</p>
          {lot.myPhoto ? (
            <p className="text-sm text-muted-foreground">Your handoff photo sent · {lot.myPhoto.confirmed ? <span className="text-live">{lot.counterpart.name} confirmed it</span> : `waiting on ${lot.counterpart.name} to confirm`}</p>
          ) : (
            <CameraCapture purpose="swap" label="Photo what you are handing over" onCaptured={(photoId) => void act({ action: 'lot_photo', photoId })} />
          )}
          {!lot.theirPhoto ? (
            <p className="text-sm text-muted-foreground">Waiting on {lot.counterpart.name}’s fresh handoff photo.</p>
          ) : lot.theirPhoto.confirmed ? (
            <p className="text-sm text-live">You confirmed what you received.</p>
          ) : (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/photos/${lot.theirPhoto.photoId}`} alt="Their handoff photo" className="aspect-[4/3] w-full rounded-md object-cover" />
              <button type="button" disabled={busy} onClick={() => act({ action: 'lot_confirm' })} className="min-h-12 rounded-lg bg-live font-semibold text-live-foreground disabled:opacity-50">It matches — confirm the lot</button>
            </>
          )}
          <button type="button" disabled={busy} onClick={() => act({ action: 'lot_cancel' })} className="min-h-11 rounded-lg border border-border text-sm text-muted-foreground">Call off the lot swap</button>
        </div>
      )}
      {lot.completedAt && <p className="text-sm text-live">Whole lot traded — both handoff photos confirmed.</p>}
      <p className="text-xs text-muted-foreground">{timeAgo(lot.updatedAt, floor.serverTime)}</p>
    </article>
  )
}
