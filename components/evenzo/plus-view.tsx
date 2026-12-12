'use client'

import { useDeferredValue, useState } from 'react'
import useSWR from 'swr'
import { BrandField } from './brand-field'
import { ValueGuideStrip, useValueRef } from './value-guide-strip'
import { BRAND_TIERS_NOTE, CATEGORIES, PLACES_LEGAL_ERROR, isTradingPlaces, placesMoneyProblem, brandLabel, requiresNewUntouchedCondition, expiryProblem, getCategory, getMicro, guidelineFor, type CategoryId, type MicroId } from '@/lib/catalog'
import { GuidelineBox } from './guideline-box'
import { ConditionField } from './condition-field'
import { useTitleGuideline } from './title-guideline'
import { send } from '@/lib/floor-client'
import type { FloorPayload } from '@/lib/types'
import { Field, SectionTitle, inputClass } from './bits'
import { Empty } from './floor-view'
import { ItemTagCard } from './item-tag'
import { ShareButton } from './share'
import { CameraCapture } from './camera'
import { StoryField } from './story-field'
import { TradingPlacesGuide, PlacesLegalCheckbox } from './trading-places-guide'
import { descriptionProblem } from '@/lib/item-description'
import { LEGAL_ERROR } from '@/lib/legal-guidelines'
import { LegalComplianceField } from './legal-compliance-field'

type Placement = { category: CategoryId; micro: MicroId; matched: boolean } | null

const previewFetcher = async (url: string) => {
  const res = await fetch(url)
  if (!res.ok) return null
  return ((await res.json()) as { placement: Placement }).placement
}

export function PlusView({ floor, onPosted, onNeedVerify }: { floor: FloorPayload; onPosted: () => void; onNeedVerify: () => void }) {
  const [title, setTitle] = useState('')
  const [photoId, setPhotoId] = useState<string | null>(null)
  const [photoMissing, setPhotoMissing] = useState(false)
  const [story, setStory] = useState('')
  const [storyShown, setStoryShown] = useState(false)
  const [camKey, setCamKey] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [posted, setPosted] = useState<{ id: string; title: string } | null>(null)
  const [cat, setCat] = useState('')
  const [microSel, setMicroSel] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [placesOk, setPlacesOk] = useState(false)
  const [placesMissing, setPlacesMissing] = useState(false)
  const [legalOk, setLegalOk] = useState(false)
  const [legalMissing, setLegalMissing] = useState(false)
  const [expiresOn, setExpiresOn] = useState('')
  const [condition, setCondition] = useState('Lightly Used')
  const [brand, setBrand] = useState('')
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const vr = useValueRef()
  const deferred = useDeferredValue(title.trim())
  const { data: placement } = useSWR(deferred.length > 1 ? `/api/items?title=${encodeURIComponent(deferred)}&category=${encodeURIComponent(cat)}` : null, previewFetcher)
  const activeCat = CATEGORIES.find((c) => c.id === cat)
  const effCat = (cat || placement?.category || '') as string
  const effMicro = (microSel || (placement && (!cat || placement.category === cat) ? placement.micro : '') || '') as string
  const isPlaces = isTradingPlaces(effCat)
  const guideline = effCat && effMicro ? guidelineFor(effCat, effMicro, title) : null
  const local = useTitleGuideline(title, cat)
  const newOnly = microSel ? requiresNewUntouchedCondition(cat, title, microSel) : local.newOnly

  async function submit(form: HTMLFormElement) {
    setError(null)
    setNotice(null)
    if (isPlaces) {
      if (!placesOk) { setPlacesMissing(true); return setError(PLACES_LEGAL_ERROR) }
      const money = placesMoneyProblem(title, story, new FormData(form).get('stayWindow'), new FormData(form).get('swapDetails'))
      if (money) return setError(money)
    }
    if (!photoId || descriptionProblem(story, { title: title, category: effCat })) {
      if (!photoId) setPhotoMissing(true)
      if (descriptionProblem(story, { title: title, category: effCat })) setStoryShown(true)
      return setError(!photoId ? 'Add a photo of your item before posting.' : (descriptionProblem(story, { title: title, category: effCat }) ?? ''))
    }
    if (!legalOk) { setLegalMissing(true); return setError(LEGAL_ERROR) }
    setPending(true)
    const data = Object.fromEntries(new FormData(form))
    if (guideline) {
      if (!confirmed) { setPending(false); return setError('Confirm the ' + (getCategory(effCat)?.name ?? '') + ' guidelines first.') }
      if (guideline.expiry === 'required' && !expiresOn) { setPending(false); return setError('Enter the Expiration / Best-By date — it must be today or later.') }
      const bad = expiresOn ? expiryProblem(expiresOn) : null
      if (bad) { setPending(false); return setError(bad) }
    }
    try {
      const placed = await send<{ id: string; category: CategoryId; micro: MicroId; matched: boolean }>('/api/items', 'POST', {
        ...data,
        story,
        valueRef: Number(data.valueRef),
        guidelineConfirmed: !!guideline && confirmed,
        expiresOn: guideline && expiresOn ? expiresOn : undefined,
        placesLegalAccepted: isPlaces ? placesOk : undefined,
        legalGuidelinesAccepted: true,
        photoId,
      })
      setPosted({ id: placed.id, title: String(data.title ?? title) })
      form.reset()
      setTitle('')
      setCat('')
      setMicroSel('')
      setConfirmed(false)
      setPlacesOk(false)
      setPlacesMissing(false)
      setLegalOk(false)
      setLegalMissing(false)
      setExpiresOn('')
      setPhotoId(null)
      setPhotoPreview(null)
      setBrand('')
      vr.reset()
      setPhotoMissing(false)
      setStory('')
      setStoryShown(false)
      setCamKey((k) => k + 1)
      setNotice(
        `Beck placed it in ${getCategory(placed.category)?.name} › ${getMicro(placed.micro)?.name}. It is live on the floor now.`,
      )
      onPosted()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not post')
    } finally {
      setPending(false)
    }
  }

  if (!floor.me?.tagVerified) {
    return (
      <div className="flex flex-col gap-3 p-4">
        <p className="text-sm leading-relaxed text-muted-foreground">
          Putting items up is for verified traders. Verify your Digital ID Tag — a live selfie and a passkey on this device — and the Plus opens.
        </p>
        <button type="button" onClick={onNeedVerify} className="min-h-12 rounded-lg bg-live font-semibold text-live-foreground">
          Verify my Tag
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 py-4">
      <p className="mx-4 -mb-3 text-xs leading-relaxed text-muted-foreground">Your piece goes live to traders across all of New York City (5 boroughs) and Long Island.</p>
      <form
        className="flex flex-col gap-4 px-4"
        onSubmit={(e) => {
          e.preventDefault()
          submit(e.currentTarget)
        }}
      >
        <div className="flex flex-col gap-1.5">
          <CameraCapture key={camKey} purpose="listing" required missing={photoMissing} label="Take photo" onCaptured={(id, prev) => { setPhotoId(id); setPhotoPreview(prev); setPhotoMissing(false) }} />
          <span className="text-xs leading-relaxed text-muted-foreground">A real photo of the actual item — no stock photos. It is the item’s Product Tag proof and is checked again at the swap.</span>
        </div>
        <ValueGuideStrip title={title} brand={brand} category={effCat} micro={effMicro} condition={newOnly ? 'New' : condition} story={story} photo={photoPreview} valueRef={vr} baseline={floor.valueRead.baselines.categories[effCat]} />
        <Field label="What is it?">
          <input
            name="title"
            required
            maxLength={60}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Brass desk lamp"
            className={inputClass}
          />
        </Field>
        <p className="-mt-2 text-sm" aria-live="polite">
          {placement ? (
            <span className={placement.matched ? 'text-live' : 'text-muted-foreground'}>
              Beck: {getCategory(placement.category)?.name} › {getMicro(placement.micro)?.name}
              {!placement.matched && ' (best guess — add a detail like the brand or type)'}
            </span>
          ) : (
            <span className="text-muted-foreground">Beck places it into its category and micro category for you.</span>
          )}
        </p>
        <p className="-mb-2 text-xs leading-relaxed text-muted-foreground" data-testid="brand-tiers-note">{BRAND_TIERS_NOTE}</p>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Category" hint="Optional">
            <select name="category" value={cat} onChange={(e) => { setCat(e.target.value); setMicroSel(''); setConfirmed(false); setPlacesOk(false); setPlacesMissing(false) }} className={inputClass}>
              <option value="">Let Beck place it</option>
              {CATEGORIES.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
            </select>
          </Field>
          <Field label="Micro category" hint="Optional">
            <select name="micro" value={microSel} onChange={(e) => { setMicroSel(e.target.value); setConfirmed(false) }} disabled={!activeCat} className={inputClass + ' disabled:opacity-50'}>
              <option value="">Beck decides</option>
              {activeCat?.micros.map((m) => (<option key={m.id} value={m.id}>{m.name}</option>))}
            </select>
          </Field>
        </div>
        <ConditionField value={condition} onChange={setCondition} newOnly={newOnly} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Value ref" hint="For tallying only">
            <input name="valueRef" type="number" inputMode="numeric" required min={1} max={100000} step={1} placeholder="40" value={vr.value} onChange={(e) => vr.type(e.target.value)} className={inputClass} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
          <BrandField category={effCat} label={brandLabel(effCat)} value={brand} onChange={setBrand} />
          </div>
          <Field label="Model" hint="Optional">
            <input name="model" maxLength={60} placeholder="Civic LX" className={inputClass} />
          </Field>
          <Field label="Year" hint="Optional">
            <input name="year" inputMode="numeric" maxLength={4} pattern="[0-9]{4}" placeholder="2019" className={inputClass} />
          </Field>
          <div className="col-span-2">
          <Field label="Type" hint="Optional">
            <input name="itemType" maxLength={40} placeholder={effCat === 'vehicles' ? 'Sedan, e-bike, scooter…' : effCat === 'art' ? 'Oil painting, lithograph…' : 'Type of item'} className={inputClass} />
          </Field>
          </div>
          <Field label="Size" hint="Optional">
            <input name="size" maxLength={40} placeholder="Queen" className={inputClass} />
          </Field>
          <Field label="Weight" hint="Optional">
            <input name="weight" maxLength={30} placeholder="12 lb" className={inputClass} />
          </Field>
        </div>
        {isPlaces && (
          <>
            <TradingPlacesGuide />
            <Field label="Swap dates / window" hint="Optional, no prices">
              <input name="stayWindow" maxLength={80} placeholder="Jul 4 to Jul 11, flexible by a day" className={inputClass} />
            </Field>
            <Field label="Guest, pet & house rules" hint="Optional, no prices">
              <input name="swapDetails" maxLength={280} placeholder="No smoking, one small dog is fine" className={inputClass} />
            </Field>
            <PlacesLegalCheckbox checked={placesOk} onChange={(v) => { setPlacesOk(v); if (v) setPlacesMissing(false) }} missing={placesMissing} />
          </>
        )}
        {guideline && <GuidelineBox guideline={guideline} categoryId={effCat} confirmed={confirmed} onConfirm={setConfirmed} expiresOn={expiresOn} onExpires={setExpiresOn} />}
        <Field label="Fit notes" hint="Optional — clothing: how it runs, cut, flaws. Rides the Product Tag.">
          <input name="fitNotes" maxLength={160} placeholder="Runs small, roomy shoulders" className={inputClass} />
        </Field>
        <Field label="Where you got it">
          <input name="acquiredFrom" maxLength={80} placeholder="Estate sale on 2nd Ave" className={inputClass} />
        </Field>
        <Field label="Store it came from">
          <input name="store" maxLength={60} placeholder="West Elm" className={inputClass} />
        </Field>
        <StoryField value={story} onChange={setStory} showError={storyShown} title={title} category={effCat} />
        <LegalComplianceField categoryId={effCat} checked={legalOk} onChange={(v) => { setLegalOk(v); if (v) setLegalMissing(false) }} missing={legalMissing} />
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {notice && <p role="status" className="text-sm text-live">{notice}</p>}
        {posted && (
          <div data-testid="share-your-listing-cta" className="flex flex-col gap-2 rounded-xl border border-offer/60 bg-offer/10 p-3">
            <p className="text-sm font-semibold">Free reach: show your trade-only listing to everyone you know.</p>
            <ShareButton kind="listing" id={posted.id} name={posted.title} label="Share Your Listing" testid="share-your-listing" solid className="min-h-12 w-full" />
          </div>
        )}
        <button type="submit" disabled={pending} className="min-h-12 rounded-lg bg-offer font-semibold text-offer-foreground disabled:opacity-50">
          {pending ? 'Putting it up…' : 'Put it up for trade'}
        </button>
      </form>

      <section className="flex flex-col gap-3">
        <SectionTitle>Your items · {floor.myItems.length}</SectionTitle>
        {floor.myItems.length === 0 ? (
          <Empty>Nothing up yet. Your first item is what you offer with.</Empty>
        ) : (
          <ul className="flex flex-col gap-3 px-4">
            {floor.myItems.map((item) => (
              <li key={item.id} className="flex flex-col gap-2">
                <ItemTagCard item={item} />
                {item.coaching?.map((tip) => (
                  <p key={tip} className="px-1 text-xs leading-relaxed text-muted-foreground">
                    <span className="text-live">Becka:</span> {tip}
                  </p>
                ))}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
