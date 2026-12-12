'use client'

import { TraderItemsDropdown } from './trader-items-dropdown'
import { BrandField } from './brand-field'
import { useState } from 'react'
import { CURB_FINDS, expiryProblem, requiresNewUntouchedCondition, getCategory, getMicro, getNeighborhood, type CategoryId, type Guideline, type MicroId, type NeighborhoodId } from '@/lib/catalog'
import { ConditionField } from './condition-field'
import { GuidelineBox } from './guideline-box'
import { TradeUpCard } from './trade-up-card'
import { send } from '@/lib/floor-client'
import type { FloorPayload, TradeUpRead, TraderSummary } from '@/lib/types'
import { Field, inputClass } from './bits'
import { Avatar } from './avatar'
import { CameraCapture } from './camera'
import { ValueGuideStrip, useValueRef } from './value-guide-strip'
import { StoryField } from './story-field'
import { descriptionProblem } from '@/lib/item-description'
import { LEGAL_ERROR } from '@/lib/legal-guidelines'
import { LegalComplianceField } from './legal-compliance-field'

interface TossRead {
  title: string
  category: CategoryId
  micro: MicroId
  matched: boolean
  likelihood: { value: number; basis: string; scope: 'micro' | 'category' } | null
  microListed: number
  looking: { wantId: string; title: string; trader: TraderSummary; neighborhood: NeighborhoodId; distanceMi: number }[]
  similar: { title: string; neighborhood: NeighborhoodId; valueRef: number; completedAt: number; sameArea: boolean }[]
  suggestedValueRef: number | null
  guideline: (Guideline & { categoryName: string }) | null
  tradeUp: TradeUpRead | null
  tradeUpBasis: string | null
  photoId: string
}

export function TossView({ floor, onPosted, onNeedVerify }: { floor: FloorPayload; onPosted: () => void; onNeedVerify: () => void }) {
  const [photoId, setPhotoId] = useState<string | null>(null)
  const [photoMissing, setPhotoMissing] = useState(false)
  const [story, setStory] = useState('')
  const [legalOk, setLegalOk] = useState(false)
  const [legalMissing, setLegalMissing] = useState(false)
  const [storyShown, setStoryShown] = useState(false)
  const [title, setTitle] = useState('')
  const [read, setRead] = useState<TossRead | null>(null)
  const [condition, setCondition] = useState<string>('Lightly Used')
  const vr = useValueRef()
  const valueRef = vr.value
  const setValueRef = vr.type
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [posted, setPosted] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState(false)
  const [expiresOn, setExpiresOn] = useState('')
  const [brand, setBrand] = useState('')

  async function getRead(withRef = false) {
    setError(null)
    if (!photoId) { setPhotoMissing(true); return setError('Add a photo of your item before posting.') }
    if (title.trim().length < 2) return setError('Say what it is in a few words so Beck can place it.')
    setPending(true)
    try {
      const r = await send<TossRead>('/api/toss', 'POST', { photoId, title, valueRef: withRef && valueRef ? Number(valueRef) : undefined })
      if (!withRef || r.category !== read?.category || r.micro !== read?.micro) { setConfirmed(false); setExpiresOn('') }
      setRead(r)
      if (!withRef && r.suggestedValueRef) vr.fill(Number(r.suggestedValueRef))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read it')
    } finally {
      setPending(false)
    }
  }

  async function post() {
    if (!read) return
    setError(null)
    if (descriptionProblem(story, { title: read.title, category: read.category })) { setStoryShown(true); return setError((descriptionProblem(story, { title: read.title, category: read.category }) ?? '')) }
    if (!legalOk) { setLegalMissing(true); return setError(LEGAL_ERROR) }
    if (read.guideline) {
      if (!confirmed) return setError('Confirm the ' + read.guideline.categoryName + ' guidelines first.')
      if (read.guideline.expiry === 'required' && !expiresOn) return setError('Enter the Expiration / Best-By date — it must be today or later.')
      const bad = expiresOn ? expiryProblem(expiresOn) : null
      if (bad) return setError(bad)
    }
    setPending(true)
    try {
      const placed = await send<{ category: CategoryId; micro: MicroId }>('/api/items', 'POST', {
        title: read.title,
        category: read.category,
        micro: read.micro,
        guidelineConfirmed: !!read.guideline && confirmed,
        expiresOn: read.guideline && expiresOn ? expiresOn : undefined,
        condition: read && requiresNewUntouchedCondition(read.category, read.title, read.micro) ? 'New' : condition,
        valueRef: Number(valueRef),
        photoId: read.photoId,
        story,
        brand: brand.trim() || undefined,
        legalGuidelinesAccepted: true,
      })
      setPosted(`Posted. Beck built its Digital Product Tag from your photo and placed it in ${getCategory(placed.category)?.name} › ${getMicro(placed.micro)?.name}. It is on the floor now.`)
      onPosted()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not post')
    } finally {
      setPending(false)
    }
  }

  if (!floor.me) return null
  if (!floor.me.tagVerified) {
    return (
      <div className="flex flex-col gap-3 p-4">
        <h2 className="text-xl font-bold">Before you toss it</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">Verify your Digital ID Tag to get Beck&apos;s read and post what you were about to toss.</p>
        <button type="button" onClick={onNeedVerify} className="min-h-12 rounded-lg bg-live font-semibold text-live-foreground">Verify my Tag</button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 px-4 py-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-bold">Before you toss it</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          We find a purpose for what you're trying to repurpose. About to throw it out or set it on the curb? Every item has value — everyday pieces too. Take one photo and Beck reads its trade likelihood, who near you wants one, and what similar pieces traded for this week. Then swap it in person at a Safe Trade Spot in minutes — never left unattended outside.
        </p>
      </div>

      {posted ? (
        <p role="status" className="rounded-lg border border-live/40 bg-live/10 p-4 text-sm text-live">{posted}</p>
      ) : (
        <>
          <section aria-label="Keep it off the curb" className="flex flex-col gap-2 rounded-xl border border-offer/40 bg-offer/5 p-3" data-testid="curb-finds">
            <p data-testid="minutes-promise" className="text-sm font-semibold text-offer">Entire trade in minutes — nothing left on the curb</p>
            <p className="text-xs leading-relaxed text-muted-foreground">Paintings, old games, pet gear, sealed snacks, bikes, linens, tools, hair tools, VHS and boat gear all trade — handed over in person at a verified Safe Trade Spot, never left on a curb or stoop. Tap one to start.</p>
            <div className="flex flex-wrap gap-2">
              {CURB_FINDS.map((c) => (
                <button key={c.category} type="button" onClick={() => { setTitle(c.example); setRead(null) }} className="min-h-11 rounded-full border border-border px-3 text-left text-xs text-foreground">
                  {c.label}
                </button>
              ))}
            </div>
          </section>
          <CameraCapture purpose="toss" required missing={photoMissing} label="Take photo" onCaptured={(id, prev) => { setPhotoId(id); setPhotoPreview(prev); setRead(null); setPhotoMissing(false) }} />
          <Field label="What is it?" hint="A few words — Beck places it in its category and micro category.">
            <input value={title} maxLength={60} onChange={(e) => { setTitle(e.target.value); setRead(null) }} placeholder="Brass desk lamp" className={inputClass} />
          </Field>
          <ValueGuideStrip title={title} brand={brand} category={read?.category} micro={read?.micro} condition={read && requiresNewUntouchedCondition(read.category, read.title, read.micro) ? 'New' : condition} story={story} photo={photoPreview} valueRef={vr} baseline={read ? floor.valueRead.baselines.categories[read.category] : undefined} />
          {!read && (
            <button type="button" disabled={pending} onClick={() => void getRead()} className="min-h-12 rounded-lg bg-value font-semibold text-value-foreground disabled:opacity-50">
              {pending ? 'Beck is reading…' : "Get Beck's read"}
            </button>
          )}
        </>
      )}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

      {read && !posted && (
        <section aria-label="Beck's read" className="flex flex-col gap-4 rounded-xl border border-value/30 bg-value/5 p-4">
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-value">Beck&apos;s read</p>
            <p className="text-sm font-medium">
              {read.title} · {getCategory(read.category)?.name} › {getMicro(read.micro)?.name}
              {!read.matched && <span className="text-muted-foreground"> (best guess)</span>}
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Trade likelihood</p>
            {read.likelihood ? (
              <p className="text-sm"><span className="font-mono text-2xl font-semibold text-value">{read.likelihood.value}%</span> <span className="text-muted-foreground">· {read.likelihood.basis}</span></p>
            ) : (
              <p className="text-sm text-muted-foreground">No read yet — not enough offers in {getCategory(read.category)?.name} have been answered on the floor. {read.microListed} up in {getMicro(read.micro)?.name} right now.</p>
            )}
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Looking for one near you</p>
            {read.looking.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nobody on the Wanted Board is looking for one right now.</p>
            ) : (
              <ul className="flex flex-col gap-1 text-sm">
                {read.looking.map((l) => (
                  <li key={l.wantId}>
                    <Avatar trader={l.trader} size={20} className="mr-1 align-middle" /><span className="font-medium">{l.trader.name}</span> <TraderItemsDropdown trader={l.trader} /> <span className="text-muted-foreground">wants “{l.title}” · {getNeighborhood(l.neighborhood)?.name}{l.distanceMi > 0 ? ` · ${l.distanceMi} mi` : ''}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Similar pieces traded this week</p>
            {read.similar.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing similar has traded this week yet.</p>
            ) : (
              <ul className="flex flex-col gap-1 text-sm">
                {read.similar.map((s, i) => (
                  <li key={i} className="flex justify-between gap-2">
                    <span className="truncate">{s.title} <span className="text-muted-foreground">· {getNeighborhood(s.neighborhood)?.name}{s.sameArea ? ' · your area' : ''}</span></span>
                    <span className="shrink-0 font-mono text-value">ref {s.valueRef}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {read.guideline && <GuidelineBox guideline={read.guideline} categoryId={read.category} confirmed={confirmed} onConfirm={setConfirmed} expiresOn={expiresOn} onExpires={setExpiresOn} />}
          <BrandField category={read.category} value={brand} onChange={setBrand} />
          <StoryField value={story} onChange={setStory} showError={storyShown} title={read.title} category={read.category} />
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2"><ConditionField value={condition} onChange={setCondition} newOnly={requiresNewUntouchedCondition(read.category, read.title, read.micro)} /></div>
            <Field label="Value ref" hint="For tallying only">
              <input type="number" inputMode="numeric" min={1} max={100000} step={1} value={valueRef} onChange={(e) => setValueRef(e.target.value)} placeholder="40" className={inputClass} />
            </Field>
          </div>
          {read.tradeUp ? <TradeUpCard read={read.tradeUp} basis={read.tradeUpBasis} /> : <p className="text-sm text-muted-foreground">Enter a value ref to see what you could trade up for.</p>}
          <button type="button" disabled={pending || !valueRef} onClick={() => void getRead(true)} className="min-h-11 rounded-lg border border-offer/50 text-sm font-semibold text-offer disabled:opacity-50">
            Show what I could trade up for at my ref
          </button>
          <LegalComplianceField categoryId={read.category} checked={legalOk} onChange={(v) => { setLegalOk(v); if (v) setLegalMissing(false) }} missing={legalMissing} />
          {error && <p role="alert" data-testid="legal-error" className="text-sm text-destructive">{error}</p>}
          <button type="button" disabled={pending || !valueRef} onClick={post} className="min-h-12 rounded-lg bg-offer font-semibold text-offer-foreground disabled:opacity-50">
            {pending ? 'Posting…' : 'Post it for trade — one tap'}
          </button>
        </section>
      )}
    </div>
  )
}
