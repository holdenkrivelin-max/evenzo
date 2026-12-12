'use client'

import { useDeferredValue, useState } from 'react'
import useSWR from 'swr'
import { CONDITIONS, getCategory, getMicro, type CategoryId, type MicroId } from '@/lib/catalog'
import { send } from '@/lib/floor-client'
import type { FloorPayload } from '@/lib/types'
import { Field, SectionTitle, inputClass } from './bits'
import { Empty } from './floor-view'
import { ItemTagCard } from './item-tag'
import { CameraCapture } from './camera'

type Placement = { category: CategoryId; micro: MicroId; matched: boolean } | null

const previewFetcher = async (url: string) => {
  const res = await fetch(url)
  if (!res.ok) return null
  return ((await res.json()) as { placement: Placement }).placement
}

export function PlusView({ floor, onPosted, onNeedVerify }: { floor: FloorPayload; onPosted: () => void; onNeedVerify: () => void }) {
  const [title, setTitle] = useState('')
  const [photoId, setPhotoId] = useState<string | null>(null)
  const [camKey, setCamKey] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const deferred = useDeferredValue(title.trim())
  const { data: placement } = useSWR(deferred.length > 1 ? `/api/items?title=${encodeURIComponent(deferred)}` : null, previewFetcher)

  async function submit(form: HTMLFormElement) {
    setError(null)
    setNotice(null)
    if (!photoId) return setError('Take a fresh photo of the item first — it is what proves the listing is the real piece in your hands.')
    setPending(true)
    const data = Object.fromEntries(new FormData(form))
    try {
      const placed = await send<{ category: CategoryId; micro: MicroId; matched: boolean }>('/api/items', 'POST', {
        ...data,
        valueRef: Number(data.valueRef),
        photoId,
      })
      form.reset()
      setTitle('')
      setPhotoId(null)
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
      <form
        className="flex flex-col gap-4 px-4"
        onSubmit={(e) => {
          e.preventDefault()
          submit(e.currentTarget)
        }}
      >
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">Fresh photo of the actual item</span>
          <CameraCapture key={camKey} purpose="listing" label="Open camera" onCaptured={(id) => setPhotoId(id)} />
          <span className="text-xs leading-relaxed text-muted-foreground">In-app camera only — no gallery, no stock photos. This photo is the item’s Product Tag proof and is checked again at the swap.</span>
        </div>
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
        <div className="grid grid-cols-2 gap-3">
          <Field label="Condition">
            <select name="condition" defaultValue="Good" className={inputClass}>
              {CONDITIONS.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Value ref" hint="For tallying only">
            <input name="valueRef" type="number" inputMode="numeric" required min={1} max={100000} step={1} placeholder="40" className={inputClass} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
          <Field label="Brand" hint="Optional">
            <input name="brand" maxLength={40} placeholder="IKEA" className={inputClass} />
          </Field>
          </div>
          <Field label="Size" hint="Optional">
            <input name="size" maxLength={40} placeholder="Queen" className={inputClass} />
          </Field>
          <Field label="Weight" hint="Optional">
            <input name="weight" maxLength={30} placeholder="12 lb" className={inputClass} />
          </Field>
        </div>
        <Field label="Fit notes" hint="Optional — clothing: how it runs, cut, flaws. Rides the Product Tag.">
          <input name="fitNotes" maxLength={160} placeholder="Runs small, roomy shoulders" className={inputClass} />
        </Field>
        <Field label="Where you got it">
          <input name="acquiredFrom" maxLength={80} placeholder="Estate sale on 2nd Ave" className={inputClass} />
        </Field>
        <Field label="Store it came from">
          <input name="store" maxLength={60} placeholder="West Elm" className={inputClass} />
        </Field>
        <Field label="Your story">
          <textarea name="story" maxLength={280} rows={3} placeholder="Lit my first apartment desk for four years." className={inputClass} />
        </Field>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {notice && <p role="status" className="text-sm text-live">{notice}</p>}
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
