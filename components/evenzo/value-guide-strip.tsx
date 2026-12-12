'use client'

import { useEffect, useMemo, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { getCategory } from '@/lib/catalog'
import { AUTO_GUIDE_NOTE, AUTO_GUIDE_SOURCE, AUTO_GUIDE_LABEL, TIER_NOTE, estimateTradeValue, fmtPts, fmtRange, storySignals, wearCheckpoints } from '@/lib/value-guide'
import { analyzePhoto, type Level, type PhotoRead } from '@/lib/photo-check'
import type { BaselineRow } from '@/lib/types'
import { cn } from '@/lib/utils'

/** Trade-Value Ref state shared by a listing form: typing marks it manual, the guide may auto-fill only while it is untouched. */
export function useValueRef() {
  const [value, setRaw] = useState('')
  const [manual, setManual] = useState(false)
  return {
    value,
    manual,
    /** Trader typed (or cleared) the field. */
    type: (v: string) => { setRaw(v); setManual(v !== '') },
    /** Guide fills it (one-tap Use or auto-suggest). */
    fill: (n: number) => { setRaw(String(n)); setManual(false) },
    reset: () => { setRaw(''); setManual(false) },
  }
}
export type ValueRefState = ReturnType<typeof useValueRef>

const tone: Record<Level, string> = { good: 'text-live', ok: 'text-value', low: 'text-offer' }
const mark: Record<Level, string> = { good: '✓', ok: '•', low: '!' }

export function ValueGuideStrip({
  title,
  brand,
  category,
  micro,
  condition,
  story,
  photo,
  valueRef,
  baseline,
}: {
  title: string
  brand?: string
  category?: string
  micro?: string
  condition: string
  story?: string
  /** Data URL of the item photo once taken or uploaded. */
  photo?: string | null
  valueRef: ValueRefState
  /** Real Evenzo floor average for this category, when it has one. */
  baseline?: BaselineRow | null
}) {
  const t = title.trim()
  const active = !!photo || t.length > 1 || !!(brand && brand.trim()) || !!category
  const est = useMemo(() => (active ? estimateTradeValue({ title: t, brand, category, micro, condition }) : null), [active, t, brand, category, micro, condition])
  const [read, setRead] = useState<PhotoRead | null>(null)
  const [reading, setReading] = useState(false)

  useEffect(() => {
    let live = true
    if (!photo) { setRead(null); setReading(false); return }
    setReading(true)
    void analyzePhoto(photo).then((r) => { if (live) { setRead(r); setReading(false) } })
    return () => { live = false }
  }, [photo])

  const mid = est?.mid
  const { manual, fill, value } = valueRef
  useEffect(() => {
    if (mid && !manual && value !== String(mid)) fill(mid)
  }, [mid, manual, value, fill])

  if (!est) return null
  const wear = wearCheckpoints(est.categoryId, est.micro ?? micro, t)
  const sig = storySignals(story ?? '')
  const s = est.steps
  const catName = getCategory(est.categoryId)?.name ?? est.categoryName
  const floorAvg = baseline && baseline.n > 0 ? baseline : null

  return (
    <section data-testid="value-guide" aria-label="Why we estimated this value" className="flex flex-col gap-3 rounded-xl border border-value/40 bg-value/5 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <Sparkles className="size-4 text-value" aria-hidden="true" />
        <h3 className="text-base font-semibold text-value">Why We Estimated This Value</h3>
      </div>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" data-testid="value-guide-label">{AUTO_GUIDE_LABEL} · Estimated from Brand, Category &amp; Condition</p>

      <div className="flex flex-col gap-1">
        <p className="text-sm">
          <span className="font-mono text-lg font-semibold text-value" data-testid="value-guide-range">{fmtRange(est)}</span>
        </p>
        <p className="text-sm text-foreground">
          Suggested ref <span className="font-mono font-semibold" data-testid="value-guide-mid">{fmtPts(est.mid)}</span> trade-value pts
        </p>
        <button
          type="button"
          data-testid="value-guide-use"
          onClick={() => valueRef.fill(est.mid)}
          className="mt-1 min-h-11 rounded-lg bg-value px-4 text-sm font-semibold text-background"
        >
          Use {fmtPts(est.mid)}
        </button>
        {manual && value && value !== String(est.mid) && <p className="text-xs text-muted-foreground">You typed {value}. Your number stays — tap Use to switch back.</p>}
      </div>

      {/* Brand & demand */}
      <div className="flex flex-col gap-1 rounded-lg bg-background/40 p-2" data-testid="value-guide-brand">
        <p className="text-sm font-semibold">Brand &amp; demand</p>
        <p className="text-sm">
          {est.brand ? <span className="font-medium">{est.brand}</span> : <span className="font-medium">No brand named</span>}
          {' · '}
          <span className="rounded-full border border-value/40 px-2 py-0.5 text-xs text-value" data-testid="value-guide-tier">{est.tierLabel}</span>
        </p>
        <p className="text-xs leading-relaxed text-muted-foreground">{TIER_NOTE[est.tier]} {s.tier !== 1 ? 'Shifts the band ×' + s.tier + ' in ' + catName + '.' : ''}</p>
      </div>

      {/* Condition & wear checkpoints */}
      <div className="flex flex-col gap-1 rounded-lg bg-background/40 p-2" data-testid="value-guide-wear">
        <p className="text-sm font-semibold">Condition &amp; wear checkpoints</p>
        <p className="text-sm">{est.condition} counts at <span className="font-mono font-semibold">{Math.round(s.condition * 100)}%</span> of the New band.</p>
        <p className="text-xs font-medium text-foreground">{wear.heading} — easy to overlook:</p>
        <ul className="flex list-disc flex-col gap-0.5 pl-5 text-xs leading-relaxed text-muted-foreground">
          {wear.spots.map((x) => (<li key={x}>{x}</li>))}
        </ul>
      </div>

      {/* Photo & story signals */}
      <div className="flex flex-col gap-1 rounded-lg bg-background/40 p-2" data-testid="value-guide-signals">
        <p className="text-sm font-semibold">Photo &amp; story signals</p>
        {!photo ? (
          <p className="text-xs leading-relaxed text-muted-foreground" data-testid="value-guide-photo">Take or upload your photo and Evenzo reads its size, lighting and sharpness right here.</p>
        ) : reading || !read ? (
          <p className="text-xs text-muted-foreground" data-testid="value-guide-photo">{reading ? 'Reading your photo…' : 'Could not read this photo’s pixels — it still attaches.'}</p>
        ) : (
          <ul className="flex flex-col gap-0.5 text-xs leading-relaxed" data-testid="value-guide-photo">
            {([['Resolution', read.resolution], ['Lighting', read.lighting], ['Clarity', read.clarity]] as const).map(([k, v]) => (
              <li key={k} className={cn('break-words', tone[v.level])}><span aria-hidden="true">{mark[v.level]}</span> <span className="font-semibold">{k}:</span> {v.text}</li>
            ))}
            {read.tips.map((tip) => (<li key={tip} className="break-words text-muted-foreground">Tip: {tip}</li>))}
          </ul>
        )}
        <ul className="mt-1 flex flex-col gap-0.5 text-xs leading-relaxed" data-testid="value-guide-story">
          {sig.checks.map((c) => (
            <li key={c.id} className={cn('break-words', c.found ? 'text-live' : 'text-muted-foreground')}>
              <span aria-hidden="true">{c.found ? '✓' : '○'}</span> <span className="font-semibold">{c.label}</span> — {c.found ? 'in your story' : c.tip}
            </li>
          ))}
        </ul>
        <p className="text-xs leading-relaxed text-muted-foreground">Photo and story do not change the number — they help traders trust it, so swaps close faster ({sig.found}/3 story details so far).</p>
      </div>

      {/* Transparent formula */}
      <div className="flex flex-col gap-1 rounded-lg bg-background/40 p-2" data-testid="value-guide-formula">
        <p className="text-sm font-semibold">The exact formula</p>
        <ol className="flex flex-col gap-0.5 text-xs leading-relaxed text-foreground">
          <li>1. {catName}{s.baseNote ? ' (' + s.baseNote + ')' : ''} base: <span className="font-mono">{fmtPts(s.base)} pts</span></li>
          <li>2. Brand tier ({est.tierLabel}): <span className="font-mono">× {s.tier}</span></li>
          {s.item !== 1 && <li>3. Item type ({s.item_name}): <span className="font-mono">× {s.item}</span></li>}
          <li>{s.item !== 1 ? '4' : '3'}. Condition ({est.condition}): <span className="font-mono">× {s.condition}</span></li>
          <li>{s.item !== 1 ? '5' : '4'}. Band (±25%): <span className="font-mono">{fmtRange(est)}</span> · suggested ref <span className="font-mono">{fmtPts(est.mid)}</span></li>
        </ol>
      </div>

      {floorAvg && (
        <p className="rounded-lg border border-live/40 bg-live/5 p-2 text-sm" data-testid="value-guide-floor">
          Real Evenzo floor average in {catName}: <span className="font-mono font-semibold text-live">{fmtPts(floorAvg.avg)} pts</span> <span className="text-xs text-muted-foreground">({floorAvg.n} real {floorAvg.n === 1 ? 'item' : 'items'} on the floor or traded this month)</span>
        </p>
      )}
      <p className="text-xs leading-relaxed text-muted-foreground" data-testid="value-guide-note">{AUTO_GUIDE_SOURCE}. {AUTO_GUIDE_NOTE}</p>
    </section>
  )
}
