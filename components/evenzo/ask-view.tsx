'use client'

import { useEffect, useRef, useState } from 'react'
import { fmtPts, type GuideSummary } from '@/lib/value-guide'
import { ChevronDown, SendHorizontal } from 'lucide-react'
import { CATEGORIES, CONDITIONS, getBorough, getCategory, getMicro, getNeighborhood, type CategoryId, type MicroId } from '@/lib/catalog'
import { send, timeAgo } from '@/lib/floor-client'
import type { AreaRead, ExpertId, FloorPayload, ItemTag, SwapRead, TradeExpertsResult, TradeRead, ValueRange } from '@/lib/types'
import { bandLabel } from '@/lib/traderead'
import { TradeReadCard } from './trade-read'
import { PlatformCountsCard } from './platform-counts'
import { FutureBlueprint } from './future-blueprint'
import { LegalHubCard } from './legal-hub'
import { LivePulseAskCard } from './live-pulse-view'
import { TradingPlacesFloorCard } from './trading-places-guide'
import { cn } from '@/lib/utils'
import { Field, SectionTitle, inputClass } from './bits'
import { ItemTagCard } from './item-tag'
import { TradeUpCard } from './trade-up-card'
import { VoteBar } from './vote-bar'
import type { AskSeed } from './ask-context'
import { AreaOptions } from './area-options'

const PROMPTS = [
  'What is trading most this week?',
  'How are lamps moving today?',
  'Who is trading furniture right now?',
  'What pairs with a vintage armchair?',
  'Trade my lamp for an armchair — close in value?',
]

type Expert = 'beck' | 'becka'
type Turn = { q: string; a: string | null; expert: ExpertId; result?: TradeExpertsResult | null; read?: TradeRead | null; error?: boolean; knowledge?: string | null; valueGuide?: GuideSummary | null }
type Form = { item: string; category: string; micro: string; brand: string; model: string; year: string; itemType: string; condition: string; size: string; weight: string; fitNotes: string; description: string; valueRef: string; myItemId: string; area: string }
const EMPTY: Form = { item: '', category: '', micro: '', brand: '', model: '', year: '', itemType: '', condition: '', size: '', weight: '', fitNotes: '', description: '', valueRef: '', myItemId: '', area: '' }

const hoodName = (id: string) => getNeighborhood(id)?.name ?? id
const rng = (v: ValueRange | null | undefined) => (v ? (v.min === v.max ? String(v.avg) : v.avg + ' avg · ' + v.min + '–' + v.max) + ' (' + v.n + ')' : null)
const viaLabel = (s: SwapRead) => (s.via === 'sample-sale' ? 'Sample-Sale Drop' + (s.dropTitle ? ': ' + s.dropTitle : '') : s.via === 'drop' ? 'Drop' + (s.dropTitle ? ': ' + s.dropTitle : '') : 'Floor swap')

export function AskView({
  floor,
  seed,
  onSeedUsed,
  onOffer,
  busyId,
  onOpenSearch,
  onOpenPlaces,
  onOpenDrops,
  onOpenPulse,
}: {
  floor: FloorPayload | undefined
  seed: AskSeed | null
  onSeedUsed: () => void
  onOffer: (item: ItemTag) => void
  busyId: string | null
  onOpenSearch: (category: CategoryId | null, micro: MicroId | null) => void
  onOpenPlaces?: () => void
  onOpenDrops?: (dropId?: string) => void
  onOpenPulse?: () => void
}) {
  const [expert, setExpert] = useState<Expert>('beck')
  const [question, setQuestion] = useState('')
  const [turns, setTurns] = useState<Turn[]>([])
  const [forms, setForms] = useState<Record<Expert, Form>>({ beck: { ...EMPTY, area: floor?.me?.neighborhood ?? '' }, becka: { ...EMPTY, area: floor?.me?.neighborhood ?? '' } })
  const [formError, setFormError] = useState<string | null>(null)
  const pending = turns.some((t) => t.a === null && !t.result && !t.error)
  const myHood = floor?.me?.neighborhood ?? ''
  const canOffer = !!floor?.myItems.some((i) => i.status === 'available')
  const myAvail = floor?.myItems.filter((i) => i.status === 'available') ?? []
  const seeded = useRef(false)
  const form = forms[expert]

  const set = (k: keyof Form, v: string) =>
    setForms((all) => {
      const next = { ...all[expert], [k]: v }
      if (k === 'category') next.micro = ''
      if (k === 'myItemId' && v) {
        const it = myAvail.find((i) => i.id === v)
        if (it) next.valueRef = String(it.valueRef)
      }
      return { ...all, [expert]: next }
    })

  async function runSearch(f: Form, who: Expert) {
    const keys: (keyof Form)[] = who === 'beck'
      ? ['item', 'category', 'micro', 'brand', 'model', 'year', 'itemType', 'condition', 'size', 'weight', 'fitNotes', 'description', 'valueRef', 'myItemId', 'area']
      : ['item', 'category', 'micro', 'brand', 'model', 'year', 'itemType', 'condition', 'area']
    const cleaned: Record<string, string> = {}
    for (const k of keys) if (f[k].trim()) cleaned[k] = f[k].trim()
    if (who === 'becka' && !cleaned.item && !cleaned.category && !cleaned.micro && !cleaned.brand && !cleaned.model && !cleaned.year && !cleaned.itemType && !cleaned.condition) cleaned.text = ''
    const label = [f.item, f.brand, f.micro ? getMicro(f.micro)?.name : f.category ? getCategory(f.category)?.name : '', who === 'beck' ? f.size : '', who === 'beck' ? f.weight : '', who === 'beck' ? f.description : '']
      .map((s) => (s ?? '').trim()).filter(Boolean).join(' · ')
    setFormError(null)
    setTurns((t) => [{ q: (who === 'beck' ? 'Beck · Trade Search: ' : 'Becka · Brand, Value & Area: ') + (label || (who === 'becka' ? 'the whole community' : 'your item')), a: null, expert: who }, ...t])
    try {
      const { result } = await send<{ result: TradeExpertsResult }>('/api/ask', 'POST', { search: cleaned, expert: who })
      setTurns((t) => t.map((x, i) => (i === 0 ? { ...x, a: '', result } : x)))
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'No answer')
      setTurns((t) => t.slice(1))
    }
  }

  async function ask(q: string) {
    const text = q.trim()
    if (!text || pending) return
    setQuestion('')
    setTurns((t) => [{ q: text, a: null, expert: 'both' }, ...t])
    try {
      const { answer, result, tradeRead: read, knowledge, valueGuide } = await send<{ answer: string; result: TradeExpertsResult | null; tradeRead?: TradeRead | null; knowledge?: string | null; valueGuide?: GuideSummary | null }>('/api/ask', 'POST', { question: text })
      setTurns((t) => t.map((x, i) => (i === 0 ? { ...x, a: answer, result, read, knowledge, valueGuide } : x)))
    } catch (e) {
      setTurns((t) => t.map((x, i) => (i === 0 ? { ...x, a: e instanceof Error ? e.message : 'No answer', error: true } : x)))
    }
  }

  useEffect(() => {
    if (!seed || seeded.current) return
    seeded.current = true
    const who: Expert = seed.expert === 'becka' ? 'becka' : 'beck'
    const f: Form = { ...EMPTY, ...seed, area: seed.area ?? myHood } as Form
    if (seed.valueRef) f.valueRef = String(seed.valueRef)
    setExpert(who)
    setForms((all) => ({ ...all, [who]: f }))
    onSeedUsed()
    void runSearch(f, who)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed])

  const activeCat = CATEGORIES.find((c) => c.id === form.category)
  const isBeck = expert === 'beck'

  return (
    <div className="flex flex-col gap-4 py-4">
      {floor && (
        <div className="flex flex-col gap-2 px-4">
          <h2 className="text-lg font-semibold">Trade Read</h2>
          <PlatformCountsCard platform={floor.platform} />
        </div>
      )}
      <div className="flex flex-col gap-3 px-4">
        <h2 className="text-lg font-semibold">Trade Experts</h2>
        <div role="tablist" aria-label="Choose a trade expert" className="grid grid-cols-2 gap-2 rounded-xl border border-border bg-card p-1">
          <button
            type="button"
            role="tab"
            id="tab-beck"
            aria-selected={isBeck}
            aria-controls="expert-panel"
            onClick={() => { setExpert('beck'); setFormError(null) }}
            className={cn('min-h-12 rounded-lg px-2 text-sm font-semibold', isBeck ? 'bg-live text-live-foreground' : 'text-muted-foreground')}
          >
            Search Beck
          </button>
          <button
            type="button"
            role="tab"
            id="tab-becka"
            aria-selected={!isBeck}
            aria-controls="expert-panel"
            onClick={() => { setExpert('becka'); setFormError(null) }}
            className={cn('min-h-12 rounded-lg px-2 text-sm font-semibold', !isBeck ? 'bg-value text-value-foreground' : 'text-muted-foreground')}
          >
            Search Becka
          </button>
        </div>
        <div className={cn('rounded-xl border p-3', isBeck ? 'border-live/40 bg-live/5' : 'border-value/40 bg-value/5')}>
          {isBeck ? (
            <>
              <p className="text-sm font-semibold text-live">Beck · Trade Search &amp; Value Match</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Finds live trade matches on the floor and in Sample-Sale Drops, shows where your piece fits, and reads the trade-value match and go-through likelihood.</p>
            </>
          ) : (
            <>
              <p className="text-sm font-semibold text-value">Becka · Brand, Value &amp; Area Intelligence</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Breaks down the brand, trade value refs, what it traded for this week, the community snapshot and area-to-area trading — floor and Sample-Sale Drops.</p>
            </>
          )}
        </div>
      </div>

      <p className="px-4 text-sm font-semibold text-live">Ask Beck anything · reads the live floor</p>
      <form
        data-testid="beck-ask"
        className="flex gap-2 px-4"
        onSubmit={(e) => {
          e.preventDefault()
          ask(question)
        }}
      >
        <label className="flex-1">
          <span className="sr-only">Ask Beck a question</span>
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.nativeEvent.isComposing) e.preventDefault()
            }}
            maxLength={300}
            placeholder="Ask Beck — e.g. what is a PS5 worth?" data-testid="beck-ask-input"
            className={inputClass}
          />
        </label>
        <button type="submit" disabled={pending || !question.trim()} aria-label="Ask" data-testid="beck-ask-submit" className="evz-cta-live flex min-h-12 shrink-0 items-center justify-center gap-1.5 rounded-lg px-4 text-sm font-bold">
          <SendHorizontal className="size-5" aria-hidden="true" /> Ask
        </button>
      </form>

      {turns.length === 0 && (
        <div className="flex flex-wrap gap-2 px-4">
          {PROMPTS.map((p) => (
            <button key={p} type="button" onClick={() => ask(p)} className="min-h-11 rounded-full border border-border px-4 text-left text-sm text-muted-foreground">
              {p}
            </button>
          ))}
        </div>
      )}

      <ol className="flex flex-col gap-4" aria-live="polite">
        {turns.map((t, i) => (
          <li key={turns.length - i} className="flex flex-col gap-3">
            <p className="px-4 text-sm font-medium">{t.q}</p>
            {(t.valueGuide ?? t.result?.guide) && <GuideCard g={(t.valueGuide ?? t.result?.guide) as GuideSummary} condition={t.result?.query.condition} />}
            {t.result && t.a ? <p data-testid="ask-answer" className="mx-4 whitespace-pre-line rounded-xl border border-live/30 bg-card p-4 text-sm leading-relaxed text-foreground">{t.a}</p> : null}
            {t.result ? (
              <>
                {t.knowledge && <p data-testid="beck-knowledge" className="mx-4 rounded-xl border border-value/30 bg-value/5 p-3 text-sm text-foreground">{t.knowledge}</p>}
                <ExpertResult result={t.result} expert={t.expert} onOffer={onOffer} canOffer={canOffer} busyId={busyId} onOpenSearch={onOpenSearch} onOpenDrops={onOpenDrops} />
              </>
            ) : (
              <p data-testid={t.a === null ? 'ask-pending' : 'ask-answer'} className={cn('mx-4 whitespace-pre-line rounded-xl bg-card p-4 text-sm leading-relaxed', t.error ? 'text-destructive' : 'text-foreground')}>
                {t.a ?? 'Reading the floor…'}
              </p>
            )}
            {t.read && (
              <div className="px-4">
                <TradeReadCard read={t.read} />
              </div>
            )}
          </li>
        ))}
      </ol>

      <section id="expert-panel" role="tabpanel" aria-labelledby={isBeck ? 'tab-beck' : 'tab-becka'} className={cn('mx-4 rounded-xl border bg-card', isBeck ? 'border-live/40' : 'border-value/40')}>
        <p className="px-4 pt-3 text-sm font-semibold">{isBeck ? 'Search with Beck' : 'Search with Becka'}</p>
        <form
          className="flex flex-col gap-3 p-4"
          aria-label={isBeck ? 'Search with Beck' : 'Search with Becka'}
          onSubmit={(e) => {
            e.preventDefault()
            if (!pending) void runSearch(form, expert)
          }}
        >
          {isBeck ? (
            <>
              <Field label="Item or furniture">
                <input value={form.item} onChange={(e) => set('item', e.target.value)} maxLength={80} placeholder="Walnut credenza" className={inputClass} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Category">
                  <select value={form.category} onChange={(e) => set('category', e.target.value)} className={inputClass}>
                    <option value="">Any</option>
                    {CATEGORIES.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
                  </select>
                </Field>
                <Field label="Micro category">
                  <select value={form.micro} onChange={(e) => set('micro', e.target.value)} disabled={!activeCat} className={cn(inputClass, 'disabled:opacity-50')}>
                    <option value="">Any</option>
                    {activeCat?.micros.map((m) => (<option key={m.id} value={m.id}>{m.name}</option>))}
                  </select>
                </Field>
              </div>
              <Field label="Make / Brand">
                <input value={form.brand} onChange={(e) => set('brand', e.target.value)} maxLength={40} placeholder="IKEA" className={inputClass} />
              </Field>
              <SpecFields form={form} set={set} />
              <div className="grid grid-cols-2 gap-3">
                <Field label="Size">
                  <input value={form.size} onChange={(e) => set('size', e.target.value)} maxLength={40} placeholder="Queen" className={inputClass} />
                </Field>
                <Field label="Weight">
                  <input value={form.weight} onChange={(e) => set('weight', e.target.value)} maxLength={30} placeholder="12 lb" className={inputClass} />
                </Field>
              </div>
              <Field label="Fit notes">
                <input value={form.fitNotes} onChange={(e) => set('fitNotes', e.target.value)} maxLength={200} placeholder="Runs small, cropped" className={inputClass} />
              </Field>
              <Field label="Description">
                <textarea value={form.description} onChange={(e) => set('description', e.target.value)} maxLength={300} rows={2} placeholder="Mid-century, tapered legs, sliding doors" className={inputClass + ' h-auto py-3'} />
              </Field>
              {myAvail.length > 0 && (
                <Field label="Trade with one of your items">
                  <select value={form.myItemId} onChange={(e) => set('myItemId', e.target.value)} className={inputClass}>
                    <option value="">Pick one of your items (optional)</option>
                    {myAvail.map((i) => (<option key={i.id} value={i.id}>{i.title} · ref {i.valueRef}</option>))}
                  </select>
                </Field>
              )}
              <Field label="Your item's value ref" hint="Optional. Beck compares value refs and reads the go-through likelihood.">
                <input value={form.valueRef} onChange={(e) => set('valueRef', e.target.value)} inputMode="numeric" maxLength={6} placeholder="e.g. 60" className={inputClass} />
              </Field>
            </>
          ) : (
            <>
              <Field label="Brand">
                <input value={form.brand} onChange={(e) => set('brand', e.target.value)} maxLength={40} placeholder="Levi's" className={inputClass} />
              </Field>
              <Field label="Item or piece">
                <input value={form.item} onChange={(e) => set('item', e.target.value)} maxLength={80} placeholder="Denim jacket" className={inputClass} />
              </Field>
              <SpecFields form={form} set={set} />
              <div className="grid grid-cols-2 gap-3">
                <Field label="Category">
                  <select value={form.category} onChange={(e) => set('category', e.target.value)} className={inputClass}>
                    <option value="">Any</option>
                    {CATEGORIES.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
                  </select>
                </Field>
                <Field label="Micro category">
                  <select value={form.micro} onChange={(e) => set('micro', e.target.value)} disabled={!activeCat} className={cn(inputClass, 'disabled:opacity-50')}>
                    <option value="">Any</option>
                    {activeCat?.micros.map((m) => (<option key={m.id} value={m.id}>{m.name}</option>))}
                  </select>
                </Field>
              </div>
              <p className="text-xs text-muted-foreground">Leave everything blank to read the whole community.</p>
            </>
          )}
          <Field label="Your area" hint={isBeck ? 'Beck ranks your neighborhood first.' : 'Becka lists your area first in the Area-to-Area breakdown.'}>
            <select value={form.area} onChange={(e) => set('area', e.target.value)} className={inputClass}>
              <option value="">All NYC & Long Island</option>
              <AreaOptions />
            </select>
          </Field>
          {formError && <p role="alert" className="text-sm text-destructive">{formError}</p>}
          <button type="submit" disabled={pending} className={cn('min-h-12 rounded-lg font-semibold disabled:opacity-50', isBeck ? 'bg-live text-live-foreground' : 'bg-value text-value-foreground')}>
            {pending ? 'Reading the floor…' : isBeck ? 'Search with Beck' : 'Search with Becka'}
          </button>
        </form>
      </section>


      {onOpenPlaces && <TradingPlacesFloorCard onOpen={onOpenPlaces} />}

      {onOpenPulse && <LivePulseAskCard onOpen={onOpenPulse} />}

      <LegalHubCard />

      <FutureBlueprint />
    </div>
  )
}

function GuideCard({ g, condition }: { g: GuideSummary; condition?: string }) {
  return (
    <section data-testid="beck-value-guide" aria-label="Auto Trade-Value Guide" className="mx-4 flex flex-col gap-2 rounded-xl border border-value/40 bg-value/5 p-3">
      <p className="text-sm font-semibold text-value">Auto Trade-Value Guide · Beck &amp; Becka</p>
      <p className="break-words text-sm">
        {g.brand ? <span className="font-medium">{g.brand}</span> : <span className="font-medium">No brand named</span>} · <span className="text-value">{g.tierLabel}</span> · {g.categoryName}
      </p>
      <ul className="flex flex-col gap-1 text-sm">
        {g.bands.map((b) => (
          <li key={b.condition} className={cn('flex flex-wrap items-baseline justify-between gap-x-3', condition === b.condition && 'font-semibold')}>
            <span>{b.condition}</span>
            <span className="font-mono text-value">~{fmtPts(b.low)} – {fmtPts(b.high)} pts · ref {fmtPts(b.mid)}</span>
          </li>
        ))}
      </ul>
      {g.floor && <p className="text-sm">Real Evenzo floor average in {g.categoryName}: <span className="font-mono font-semibold text-live">{fmtPts(g.floor.avg)} pts</span> <span className="text-xs text-muted-foreground">({g.floor.n} real {g.floor.n === 1 ? 'item' : 'items'} on the floor or traded this month)</span></p>}
      <p className="text-xs leading-relaxed text-muted-foreground">{g.source}. {g.note}</p>
    </section>
  )
}

function ExpertResult({
  result: r,
  expert,
  onOffer,
  canOffer,
  busyId,
  onOpenSearch,
  onOpenDrops,
}: {
  result: TradeExpertsResult
  expert: ExpertId
  onOffer: (item: ItemTag) => void
  canOffer: boolean
  busyId: string | null
  onOpenSearch: (category: CategoryId | null, micro: MicroId | null) => void
  onOpenDrops?: (dropId?: string) => void
}) {
  const showBeck = expert !== 'becka'
  const showBecka = expert !== 'beck'
  return (
    <div className="flex flex-col gap-4">
      {showBeck && <BeckSection r={r} onOffer={onOffer} canOffer={canOffer} busyId={busyId} onOpenSearch={onOpenSearch} onOpenDrops={onOpenDrops} />}
      {showBecka && <BeckaSection r={r} />}
    </div>
  )
}

function SpecFields({ form, set }: { form: Form; set: (k: keyof Form, v: string) => void }) {
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Model">
          <input value={form.model} onChange={(e) => set('model', e.target.value)} maxLength={60} placeholder="Civic" className={inputClass} />
        </Field>
        <Field label="Year">
          <input value={form.year} onChange={(e) => set('year', e.target.value)} inputMode="numeric" maxLength={4} placeholder="2019" className={inputClass} />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Type">
          <input value={form.itemType} onChange={(e) => set('itemType', e.target.value)} maxLength={40} placeholder="Oil painting" className={inputClass} />
        </Field>
        <Field label="Condition">
          <select value={form.condition} onChange={(e) => set('condition', e.target.value)} className={inputClass}>
            <option value="">Any</option>
            {CONDITIONS.map((c) => (<option key={c} value={c}>{c}</option>))}
          </select>
        </Field>
      </div>
    </>
  )
}

function BeckSection({ r, onOffer, canOffer, busyId, onOpenSearch, onOpenDrops }: {
  r: TradeExpertsResult
  onOffer: (item: ItemTag) => void
  canOffer: boolean
  busyId: string | null
  onOpenSearch: (category: CategoryId | null, micro: MicroId | null) => void
  onOpenDrops?: (dropId?: string) => void
}) {
  const [all, setAll] = useState(false)
  const { beck } = r
  const shown = all ? beck.matches : beck.matches.slice(0, 4)
  const vm = beck.valueMatch
  const TONE = { close: 'text-live', fair: 'text-value', wide: 'text-offer' } as const
  return (
    <section aria-label="Beck's Trade Matches" className="flex flex-col gap-3">
      <div className="mx-4 flex flex-col gap-2 rounded-xl border border-live/30 bg-live/5 p-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-live">Beck · Trade Search &amp; Value Match</p>
        <p className="text-sm leading-relaxed">{beck.headline}</p>
        {r.fit && (
          <p className="text-xs text-muted-foreground">
            Where it fits: <span className="text-foreground">{getCategory(r.fit.category)?.name} › {getMicro(r.fit.micro)?.name}</span>
          </p>
        )}
        {!r.fit && r.query.category && (
          <p className="text-xs text-muted-foreground">
            Where it fits: <span className="text-foreground">{getCategory(r.query.category)?.name}</span>
          </p>
        )}
        {beck.pairsWith.length > 0 && (
          <p className="text-xs text-muted-foreground">
            Swapped for on the floor: {beck.pairsWith.map((p) => getMicro(p.micro)?.name + ' (' + p.n + ')').join(', ')}
          </p>
        )}
        {(r.fit || r.query.category) && (
          <button
            type="button"
            onClick={() => onOpenSearch((r.fit?.category ?? (r.query.category as CategoryId)) || null, (r.fit?.micro ?? null) as MicroId | null)}
            className="mt-1 min-h-11 self-start rounded-lg border border-live/50 px-3 text-sm font-semibold text-live"
          >
            Open all in Search →
          </button>
        )}
      </div>

      {(vm || beck.valueNote) && (
        <div className="mx-4 flex flex-col gap-2 rounded-xl border border-border bg-card p-4" aria-label="Beck trade-value match">
          <p className="text-xs font-semibold uppercase tracking-widest text-live">Trade-value match</p>
          {vm ? (
            <>
              <p className="text-sm leading-relaxed">{vm.summary}</p>
              {vm.closest && (
                <p className="text-sm">
                  Go-through likelihood:{' '}
                  <span className={cn('font-mono', TONE[vm.closest.band])}>{vm.likelihood === null ? '—' : vm.likelihood + '%'}</span>
                </p>
              )}
              <p className="text-xs leading-relaxed text-muted-foreground">{vm.likelihoodNote}</p>
              {vm.wide && (
                vm.closer.length ? (
                  <ul className="flex flex-col gap-1 text-xs">
                    {vm.closer.map((c) => (
                      <li key={c.id} className="break-words">Closer value: &ldquo;{c.title}&rdquo; · ref {c.valueRef} · {c.gapPct}% apart{c.dropTitle ? ' · in Drop: ' + c.dropTitle : ''}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-muted-foreground">No closer-value match is up right now.</p>
                )
              )}
            </>
          ) : (
            <p className="text-xs leading-relaxed text-muted-foreground">{beck.valueNote}</p>
          )}
        </div>
      )}

      {beck.tradeUp && (
        <div className="mx-4">
          <TradeUpCard read={beck.tradeUp} onOffer={onOffer} canOffer={canOffer} busyId={busyId} />
        </div>
      )}

      {shown.length > 0 && (
        <ul className="flex flex-col gap-3 px-4">
          {shown.map((m) => (
            <li key={m.item.id} className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {m.inArea && <span className="rounded-full bg-live/15 px-2 py-1 font-medium text-live">In your area</span>}
                {m.drop && (
                  <span className="rounded-full bg-offer/15 px-2 py-1 font-medium text-offer">
                    In {m.drop.type === 'sample-sale' ? 'Sample-Sale Drop' : 'Drop'}: {m.drop.title}
                  </span>
                )}
                {m.value && (
                  <span className={cn('rounded-full bg-secondary px-2 py-1 font-medium', TONE[m.value.band])}>
                    {bandLabel(m.value.band)} · {m.value.gapPct}% apart{m.value.likelihood !== null ? ' · ' + m.value.likelihood + '% go-through' : ''}
                  </span>
                )}
                {m.reasons.slice(0, 3).map((x) => (
                  <span key={x} className="rounded-full bg-secondary px-2 py-1 text-muted-foreground">{x}</span>
                ))}
              </div>
              <ItemTagCard item={m.item} onOffer={onOffer} canOffer={canOffer} busy={busyId === m.item.id} hideExperts />
              {r.query.myItemId ? (
                <VoteBar itemA={r.query.myItemId} itemB={m.item.id} canVote />
              ) : (
                <p className="text-xs text-muted-foreground">Pick one of your items in the search to weigh in with the community on this matchup.</p>
              )}
              {m.drop && onOpenDrops && (
                <button type="button" onClick={() => onOpenDrops(m.drop!.id)} className="min-h-11 rounded-lg border border-offer/50 text-sm font-semibold text-offer">
                  View the {m.drop.type === 'sample-sale' ? 'Sample-Sale Drop' : 'Drop'} →
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {beck.matches.length > 4 && (
        <button type="button" onClick={() => setAll((v) => !v)} className="mx-4 min-h-11 rounded-lg border border-border text-sm text-muted-foreground">
          {all ? 'Show fewer' : 'Show all ' + beck.matches.length + ' matches'}
        </button>
      )}
    </section>
  )
}

function BeckaSection({ r }: { r: TradeExpertsResult }) {
  const { becka } = r
  const c = becka.community
  const v = becka.value
  return (
    <section aria-label="Becka's Deep Read" className="flex flex-col gap-3">
      <div className="mx-4 flex flex-col gap-4 rounded-xl border border-value/30 bg-value/5 p-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-value">Becka · Brand, Value &amp; Area Intelligence</p>

        <div className="flex flex-col gap-1">
          <h3 className="text-sm font-semibold">Brand</h3>
          {becka.brand ? (
            <p className="text-sm leading-relaxed text-muted-foreground">
              <span className="text-foreground">{becka.brand.name}</span>: {becka.brand.live} up now ({becka.brand.liveFloor} on the floor, {becka.brand.liveDrops} in Drops) from {becka.brand.traders} trader{becka.brand.traders === 1 ? '' : 's'}
              {becka.brand.areas.length ? ' (' + becka.brand.areas.map(hoodName).join(', ') + ')' : ''}. Value refs {rng(becka.brand.value) ?? 'no read yet'}. Swaps: {becka.brand.swapsWeek} this week ({becka.brand.dropSwapsWeek} in Drops), {becka.brand.swapsMonth} this month ({becka.brand.dropSwapsMonth} in Drops).
              {becka.brand.tradedFor.length > 0 && (
                <> Recently traded for: {becka.brand.tradedFor.map((t) => '"' + t.gave + '" ⇄ "' + t.got + '"').join('; ')}.</>
              )}
            </p>
          ) : (
            <p className="text-sm leading-relaxed text-muted-foreground">{becka.brandNote}</p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <h3 className="text-sm font-semibold">Value refs <span className="font-normal text-muted-foreground">· a trade tally, never a price</span></h3>
          <dl className="grid grid-cols-1 gap-1 text-sm">
            <ValueRow label="Live now (floor + Drops)" v={v.live} />
            <ValueRow label="· on the floor" v={v.liveFloor} />
            <ValueRow label="· in Drops" v={v.liveDrops} />
            <ValueRow label="Swapped this week" v={v.week} />
            <ValueRow label="· floor swaps" v={v.weekFloor} />
            <ValueRow label="· Drop swaps" v={v.weekDrops} />
            <ValueRow label="Swapped this month" v={v.month} />
            <ValueRow label="· floor swaps" v={v.monthFloor} />
            <ValueRow label="· Drop swaps" v={v.monthDrops} />
            <ValueRow label="Sample-Sale pieces" v={v.sampleSale} />
          </dl>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">What it traded for this week <span className="font-mono text-xs text-value">{becka.thisWeekCount}</span></h3>
          {becka.thisWeek.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing like it has completed a swap this week — no read yet.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {becka.thisWeek.map((s) => (
                <SwapLine key={s.at + s.a.title + s.b.title} s={s} />
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">Community snapshot</h3>
          <dl className="grid grid-cols-3 gap-2">
            <Stat label="On the floor" value={c.onFloor} sub={c.matchingLive + ' match'} />
            <Stat label="In Drops" value={c.inDrops} sub={c.inDropsMatching + ' match'} />
            <Stat label="Open offers" value={c.openOffers} sub={c.openOffersMatching + ' match'} />
            <Stat label="Online" value={c.tradersOnline} />
            <Stat label="Swaps / wk" value={c.swapsWeek} sub={c.floorSwapsWeek + ' floor · ' + c.dropSwapsWeek + ' Drops'} />
            <Stat label="Likelihood" value={c.likelihood === null ? 'no read' : c.likelihood + '%'} sub={c.likelihood === null ? 'needs 3 answered offers (' + c.resolvedOffers + ')' : c.likelihoodScope} />
          </dl>
        </div>
      </div>

      <SectionTitle>Area to area · NYC &amp; Long Island</SectionTitle>
      {becka.areas.length === 0 ? (
        <p className="mx-4 rounded-xl bg-card p-4 text-sm text-muted-foreground">No neighborhood across NYC or Long Island has any live trading yet — honestly, nothing to compare.</p>
      ) : (
        <ul className="flex flex-col gap-2 px-4">
          {becka.areas.map((a) => (
            <AreaCard key={a.neighborhood} a={a} />
          ))}
        </ul>
      )}
      {becka.notes.map((n) => (
        <p key={n} className="mx-4 text-xs leading-relaxed text-muted-foreground">Becka: {n}</p>
      ))}
    </section>
  )
}

function ValueRow({ label, v }: { label: string; v: ValueRange | null | undefined }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-mono text-xs text-value">{rng(v) ?? <span className="text-muted-foreground">no read yet</span>}</dd>
    </div>
  )
}

function Stat({ label, value, sub }: { label: string; value: number | string; sub?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 rounded-lg bg-surface p-2">
      <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="font-mono text-base tabular-nums text-value">{value}</dd>
      {sub && <span className="text-xs leading-tight text-muted-foreground">{sub}</span>}
    </div>
  )
}

function SwapLine({ s }: { s: SwapRead }) {
  return (
    <li className="rounded-lg bg-surface p-3 text-sm">
      <p className="leading-snug">
        <span className={s.a.matched ? 'font-semibold text-foreground' : ''}>&ldquo;{s.a.title}&rdquo;</span> <span className="text-live">⇄</span>{' '}
        <span className={s.b.matched ? 'font-semibold text-foreground' : ''}>&ldquo;{s.b.title}&rdquo;</span>
      </p>
      <p className="mt-1 break-words text-xs text-muted-foreground">
        <span className={s.via === 'floor' ? '' : 'font-semibold text-offer'}>{viaLabel(s)}</span> · {hoodName(s.a.neighborhood)} ⇄ {hoodName(s.b.neighborhood)} · ref {s.a.valueRef} ⇄ {s.b.valueRef} · {timeAgo(s.at)}
      </p>
    </li>
  )
}

function AreaCard({ a }: { a: AreaRead }) {
  return (
    <li className={cn('flex flex-col gap-2 rounded-xl border p-3', a.yours ? 'border-value/60 bg-value/5' : 'border-border bg-card')}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="min-w-0 break-words text-sm font-semibold">{hoodName(a.neighborhood)} <span className="font-normal text-muted-foreground">· {getBorough(getNeighborhood(a.neighborhood)?.borough ?? '')?.name}</span></h3>
        {a.yours && <span className="rounded-full bg-value/15 px-2 py-1 text-xs font-medium text-value">Your area</span>}
      </div>
      <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
        <dt className="text-muted-foreground">Live matching</dt>
        <dd className="text-right font-mono">{a.liveMatching} <span className="text-muted-foreground">of {a.liveAll} up</span></dd>
        <dt className="text-muted-foreground">Swapped this week</dt>
        <dd className="text-right font-mono">{a.swapsWeekMatching} <span className="text-muted-foreground">of {a.swapsWeekAll}</span></dd>
        <dt className="text-muted-foreground">Floor · Drop swaps</dt>
        <dd className="text-right font-mono">{a.floorSwapsWeek} · {a.dropSwapsWeek}</dd>
        <dt className="text-muted-foreground">Typical value ref</dt>
        <dd className="text-right font-mono text-value">{rng(a.value) ?? <span className="text-muted-foreground">no read yet</span>}</dd>
      </dl>
      {a.pairs.length > 0 ? (
        <ul className="flex flex-col gap-1 text-xs text-muted-foreground">
          {a.pairs.map((s) => (
            <li key={s.at + s.a.title} className="break-words">&ldquo;{s.a.title}&rdquo; ⇄ &ldquo;{s.b.title}&rdquo;{s.via !== 'floor' ? ' · ' + (s.via === 'sample-sale' ? 'Sample-Sale Drop' : 'Drop') : ''}</li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-muted-foreground">No matching swap here this week{a.liveAll === 0 ? ' and nothing up yet' : ''}.</p>
      )}
    </li>
  )
}
