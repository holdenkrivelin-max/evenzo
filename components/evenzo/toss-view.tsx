'use client'

import { useState } from 'react'
import { CONDITIONS, getCategory, getMicro, getNeighborhood, type CategoryId, type MicroId, type NeighborhoodId } from '@/lib/catalog'
import { send } from '@/lib/floor-client'
import type { FloorPayload, TraderSummary } from '@/lib/types'
import { Field, inputClass } from './bits'
import { Avatar } from './avatar'
import { CameraCapture } from './camera'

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
  photoId: string
}

export function TossView({ floor, onPosted, onNeedVerify }: { floor: FloorPayload; onPosted: () => void; onNeedVerify: () => void }) {
  const [photoId, setPhotoId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [read, setRead] = useState<TossRead | null>(null)
  const [condition, setCondition] = useState<string>('Good')
  const [valueRef, setValueRef] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [posted, setPosted] = useState<string | null>(null)

  async function getRead() {
    setError(null)
    if (!photoId) return setError('Take one photo of the item first.')
    if (title.trim().length < 2) return setError('Say what it is in a few words so Beck can place it.')
    setPending(true)
    try {
      const r = await send<TossRead>('/api/toss', 'POST', { photoId, title })
      setRead(r)
      if (r.suggestedValueRef) setValueRef(String(r.suggestedValueRef))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read it')
    } finally {
      setPending(false)
    }
  }

  async function post() {
    if (!read) return
    setError(null)
    setPending(true)
    try {
      const placed = await send<{ category: CategoryId; micro: MicroId }>('/api/items', 'POST', {
        title: read.title,
        condition,
        valueRef: Number(valueRef),
        photoId: read.photoId,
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
          About to throw it out, donate it, or leave it on the curb? Take one photo. Beck reads its trade likelihood, who near you is looking for one, and what similar pieces traded for this week.
        </p>
      </div>

      {posted ? (
        <p role="status" className="rounded-lg border border-live/40 bg-live/10 p-4 text-sm text-live">{posted}</p>
      ) : (
        <>
          <CameraCapture purpose="toss" label="Take one photo" onCaptured={(id) => { setPhotoId(id); setRead(null) }} />
          <Field label="What is it?" hint="A few words — Beck places it in its category and micro category.">
            <input value={title} maxLength={60} onChange={(e) => { setTitle(e.target.value); setRead(null) }} placeholder="Brass desk lamp" className={inputClass} />
          </Field>
          {!read && (
            <button type="button" disabled={pending} onClick={getRead} className="min-h-12 rounded-lg bg-value font-semibold text-value-foreground disabled:opacity-50">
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
                    <Avatar trader={l.trader} size={20} className="mr-1 align-middle" /><span className="font-medium">{l.trader.name}</span> <span className="text-muted-foreground">wants “{l.title}” · {getNeighborhood(l.neighborhood)?.name}{l.distanceMi > 0 ? ` · ${l.distanceMi} mi` : ''}</span>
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
          <div className="grid grid-cols-2 gap-3">
            <Field label="Condition">
              <select value={condition} onChange={(e) => setCondition(e.target.value)} className={inputClass}>
                {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Value ref" hint="For tallying only">
              <input type="number" inputMode="numeric" min={1} max={100000} step={1} value={valueRef} onChange={(e) => setValueRef(e.target.value)} placeholder="40" className={inputClass} />
            </Field>
          </div>
          <button type="button" disabled={pending || !valueRef} onClick={post} className="min-h-12 rounded-lg bg-offer font-semibold text-offer-foreground disabled:opacity-50">
            {pending ? 'Posting…' : 'Post it for trade — one tap'}
          </button>
        </section>
      )}
    </div>
  )
}
