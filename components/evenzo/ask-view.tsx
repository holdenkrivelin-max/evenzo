'use client'

import { useEffect, useRef, useState } from 'react'
import { ChevronDown, SendHorizontal } from 'lucide-react'
import { CATEGORIES, NEIGHBORHOODS, getCategory, getMicro, getNeighborhood, type CategoryId, type MicroId } from '@/lib/catalog'
import { send, timeAgo } from '@/lib/floor-client'
import type { AreaRead, FloorPayload, ItemTag, SwapRead, TradeExpertsResult, TradeRead, ValueRange } from '@/lib/types'
import { TradeReadCard } from './trade-read'
import { cn } from '@/lib/utils'
import { Field, SectionTitle, inputClass } from './bits'
import { ItemTagCard } from './item-tag'
import type { AskSeed } from './ask-context'

const PROMPTS = [
  'What is trading most this week?',
  'How are lamps moving today?',
  'Who is trading furniture right now?',
  'What pairs with a vintage armchair?',
  'Trade my lamp for an armchair — close in value?',
]

type Turn = { q: string; a: string | null; result?: TradeExpertsResult | null; read?: TradeRead | null; error?: boolean }
type Form = { item: string; category: string; micro: string; brand: string; size: string; weight: string; description: string; area: string }
const EMPTY: Form = { item: '', category: '', micro: '', brand: '', size: '', weight: '', description: '', area: '' }

const hoodName = (id: string) => getNeighborhood(id)?.name ?? id
const rng = (v: ValueRange | null) => (v ? (v.min === v.max ? String(v.avg) : v.avg + ' avg · ' + v.min + '–' + v.max) + ' (' + v.n + ')' : null)

export function AskView({
  floor,
  seed,
  onSeedUsed,
  onOffer,
  busyId,
  onOpenSearch,
}: {
  floor: FloorPayload | undefined
  seed: AskSeed | null
  onSeedUsed: () => void
  onOffer: (item: ItemTag) => void
  busyId: string | null
  onOpenSearch: (category: CategoryId | null, micro: MicroId | null) => void
}) {
  const [question, setQuestion] = useState('')
  const [turns, setTurns] = useState<Turn[]>([])
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState<Form>({ ...EMPTY, area: floor?.me?.neighborhood ?? '' })
  const [formError, setFormError] = useState<string | null>(null)
  const pending = turns.some((t) => t.a === null && !t.result && !t.error)
  const myHood = floor?.me?.neighborhood ?? ''
  const canOffer = !!floor?.myItems.some((i) => i.status === 'available')
  const seeded = useRef(false)

  const set = (k: keyof Form, v: string) =>
    setForm((f) => {
      const next = { ...f, [k]: v }
      if (k === 'category') next.micro = ''
      return next
    })

  async function runSearch(f: Form) {
    const cleaned = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v))
    const label = [f.item, f.micro ? getMicro(f.micro)?.name : f.category ? getCategory(f.category)?.name : '', f.brand, f.size, f.weight, f.description]
      .map((s) => (s ?? '').trim()).filter(Boolean).join(' · ')
    setFormError(null)
    setTurns((t) => [{ q: 'Trade search: ' + (label || 'your item'), a: null }, ...t])
    try {
      const { result } = await send<{ result: TradeExpertsResult }>('/api/ask', 'POST', { search: cleaned })
      setTurns((t) => t.map((x, i) => (i === 0 ? { ...x, a: '', result } : x)))
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'No answer'
      setFormError(msg)
      setTurns((t) => t.slice(1))
    }
  }

  async function ask(q: string) {
    const text = q.trim()
    if (!text || pending) return
    setQuestion('')
    setTurns((t) => [{ q: text, a: null }, ...t])
    try {
      const { answer, result, tradeRead: read } = await send<{ answer: string; result: TradeExpertsResult | null; tradeRead?: TradeRead | null }>('/api/ask', 'POST', { question: text })
      setTurns((t) => t.map((x, i) => (i === 0 ? { ...x, a: answer, result, read } : x)))
    } catch (e) {
      setTurns((t) => t.map((x, i) => (i === 0 ? { ...x, a: e instanceof Error ? e.message : 'No answer', error: true } : x)))
    }
  }

  useEffect(() => {
    if (!seed || seeded.current) return
    seeded.current = true
    const f: Form = { ...EMPTY, ...seed, area: seed.area ?? myHood } as Form
    setForm(f)
    setFormOpen(true)
    onSeedUsed()
    void runSearch(f)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed])

  const activeCat = CATEGORIES.find((c) => c.id === form.category)

  return (
    <div className="flex flex-col gap-4 py-4">
      <div className="flex flex-col gap-3 px-4">
        <h2 className="text-lg font-semibold">Trade Experts</h2>
        <div className="grid gap-2">
          <div className="rounded-xl border border-live/30 bg-live/5 p-3">
            <p className="text-sm font-semibold text-live">Beck</p>
            <p className="text-xs font-medium text-foreground">Trade Search &amp; Matching Expert</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Searches live listings by item, micro category, brand, size, weight and description, and shows where your piece fits.</p>
          </div>
          <div className="rounded-xl border border-value/30 bg-value/5 p-3">
            <p className="text-sm font-semibold text-value">Becka</p>
            <p className="text-xs font-medium text-foreground">Deep Trade Intelligence Expert</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Digs into the brand, value refs, what it traded for this week, and the community — area to area. Real floor data only; where there is none, she says so.</p>
          </div>
        </div>
      </div>

      <form
        className="flex gap-2 px-4"
        onSubmit={(e) => {
          e.preventDefault()
          ask(question)
        }}
      >
        <label className="flex-1">
          <span className="sr-only">Your question</span>
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.nativeEvent.isComposing || e.keyCode === 229)) e.preventDefault()
            }}
            maxLength={300}
            placeholder="Quick question — item or category"
            className={inputClass}
          />
        </label>
        <button type="submit" disabled={pending || !question.trim()} aria-label="Ask" className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-live text-live-foreground disabled:opacity-50">
          <SendHorizontal className="size-5" aria-hidden="true" />
        </button>
      </form>

      <section className="mx-4 rounded-xl border border-border bg-card">
        <button
          type="button"
          onClick={() => setFormOpen((v) => !v)}
          aria-expanded={formOpen}
          className="flex min-h-12 w-full items-center justify-between px-4 text-sm font-semibold"
        >
          <span>Trade Search · find a trade for your item</span>
          <ChevronDown className={cn('size-4 transition-transform', formOpen && 'rotate-180')} aria-hidden="true" />
        </button>
        {formOpen && (
          <form
            className="flex flex-col gap-3 border-t border-border p-4"
            onSubmit={(e) => {
              e.preventDefault()
              if (!pending) void runSearch(form)
            }}
          >
            <Field label="Item or furniture">
              <input value={form.item} onChange={(e) => set('item', e.target.value)} maxLength={80} placeholder="Walnut credenza" className={inputClass} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Category">
                <select value={form.category} onChange={(e) => set('category', e.target.value)} className={inputClass}>
                  <option value="">Any</option>
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </Field>
              <Field label="Micro category">
                <select value={form.micro} onChange={(e) => set('micro', e.target.value)} disabled={!activeCat} className={cn(inputClass, 'disabled:opacity-50')}>
                  <option value="">Any</option>
                  {activeCat?.micros.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
              <Field label="Brand">
                <input value={form.brand} onChange={(e) => set('brand', e.target.value)} maxLength={40} placeholder="IKEA" className={inputClass} />
              </Field>
              </div>
              <Field label="Size">
                <input value={form.size} onChange={(e) => set('size', e.target.value)} maxLength={40} placeholder="Queen" className={inputClass} />
              </Field>
              <Field label="Weight">
                <input value={form.weight} onChange={(e) => set('weight', e.target.value)} maxLength={30} placeholder="12 lb" className={inputClass} />
              </Field>
            </div>
            <Field label="Description">
              <textarea value={form.description} onChange={(e) => set('description', e.target.value)} maxLength={300} rows={2} placeholder="Mid-century, tapered legs, sliding doors" className={inputClass + ' h-auto py-3'} />
            </Field>
            <Field label="Your area" hint="Beck ranks your neighborhood first and Becka lists it first.">
              <select value={form.area} onChange={(e) => set('area', e.target.value)} className={inputClass}>
                <option value="">All areas</option>
                {NEIGHBORHOODS.map((n) => (
                  <option key={n.id} value={n.id}>{n.name}</option>
                ))}
              </select>
            </Field>
            {formError && <p role="alert" className="text-sm text-destructive">{formError}</p>}
            <button type="submit" disabled={pending} className="min-h-12 rounded-lg bg-live font-semibold text-live-foreground disabled:opacity-50">
              {pending ? 'Reading the floor…' : 'Ask Beck & Becka'}
            </button>
          </form>
        )}
      </section>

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
            {t.result ? (
              <ExpertResult result={t.result} onOffer={onOffer} canOffer={canOffer} busyId={busyId} onOpenSearch={onOpenSearch} />
            ) : (
              <p className={cn('mx-4 whitespace-pre-line rounded-xl bg-card p-4 text-sm leading-relaxed', t.error ? 'text-destructive' : 'text-muted-foreground')}>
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
    </div>
  )
}

function ExpertResult({
  result: r,
  onOffer,
  canOffer,
  busyId,
  onOpenSearch,
}: {
  result: TradeExpertsResult
  onOffer: (item: ItemTag) => void
  canOffer: boolean
  busyId: string | null
  onOpenSearch: (category: CategoryId | null, micro: MicroId | null) => void
}) {
  const [all, setAll] = useState(false)
  const { beck, becka } = r
  const shown = all ? beck.matches : beck.matches.slice(0, 4)
  const c = becka.community
  return (
    <div className="flex flex-col gap-4">
      <section aria-label="Beck's Trade Matches" className="flex flex-col gap-3">
        <div className="mx-4 flex flex-col gap-2 rounded-xl border border-live/30 bg-live/5 p-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-live">Beck&apos;s Trade Matches</p>
          <p className="text-sm leading-relaxed">{beck.headline}</p>
          {r.fit && (
            <p className="text-xs text-muted-foreground">
              Where it fits: <span className="text-foreground">{getCategory(r.fit.category)?.name} › {getMicro(r.fit.micro)?.name}</span>
            </p>
          )}
          {beck.pairsWith.length > 0 ? (
            <p className="text-xs text-muted-foreground">
              Swapped for on the floor: {beck.pairsWith.map((p) => getMicro(p.micro)?.name + ' (' + p.n + ')').join(', ')}
            </p>
          ) : (
            r.fit && <p className="text-xs text-muted-foreground">No completed swaps with {getMicro(r.fit.micro)?.name} yet, so no pairing read.</p>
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
        {shown.length > 0 && (
          <ul className="flex flex-col gap-3 px-4">
            {shown.map((m) => (
              <li key={m.item.id} className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {m.inArea && <span className="rounded-full bg-live/15 px-2 py-1 font-medium text-live">In your area</span>}
                  {m.reasons.slice(0, 3).map((x) => (
                    <span key={x} className="rounded-full bg-secondary px-2 py-1 text-muted-foreground">{x}</span>
                  ))}
                </div>
                <ItemTagCard item={m.item} onOffer={onOffer} canOffer={canOffer} busy={busyId === m.item.id} />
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

      <section aria-label="Becka's Deep Read" className="flex flex-col gap-3">
        <div className="mx-4 flex flex-col gap-4 rounded-xl border border-value/30 bg-value/5 p-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-value">Becka&apos;s Deep Read</p>

          <div className="flex flex-col gap-1">
            <h3 className="text-sm font-semibold">Brand</h3>
            {becka.brand ? (
              <p className="text-sm leading-relaxed text-muted-foreground">
                <span className="text-foreground">{becka.brand.name}</span>: {becka.brand.live} up now from {becka.brand.traders} trader{becka.brand.traders === 1 ? '' : 's'}
                {becka.brand.areas.length ? ' (' + becka.brand.areas.map(hoodName).join(', ') + ')' : ''}. Value refs {rng(becka.brand.value) ?? 'no read yet'}. Swaps: {becka.brand.swapsWeek} this week, {becka.brand.swapsMonth} this month.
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
              <ValueRow label="Up on the floor now" v={becka.value.live} />
              <ValueRow label="Swapped this week" v={becka.value.week} />
              <ValueRow label="Swapped this month" v={becka.value.month} />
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
              <Stat label="Open offers" value={c.openOffers} sub={c.openOffersMatching + ' match'} />
              <Stat label="Online" value={c.tradersOnline} />
              <Stat label="Swaps today" value={c.swapsToday} />
              <Stat label="Swaps / wk" value={c.swapsWeek} sub={c.swapsWeekMatching + ' match'} />
              <Stat label="Likelihood" value={c.likelihood === null ? 'no read' : c.likelihood + '%'} sub={c.likelihood === null ? 'needs 3 answered offers (' + c.resolvedOffers + ')' : c.likelihoodScope} />
            </dl>
          </div>
        </div>

        <SectionTitle>Area to area</SectionTitle>
        {becka.areas.length === 0 ? (
          <p className="mx-4 rounded-xl bg-card p-4 text-sm text-muted-foreground">No neighborhood has any live trading yet — honestly, nothing to compare.</p>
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
    </div>
  )
}

function ValueRow({ label, v }: { label: string; v: ValueRange | null }) {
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
      <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="font-mono text-base tabular-nums text-value">{value}</dd>
      {sub && <span className="text-[10px] leading-tight text-muted-foreground">{sub}</span>}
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
      <p className="mt-1 text-xs text-muted-foreground">
        {hoodName(s.a.neighborhood)} ⇄ {hoodName(s.b.neighborhood)} · ref {s.a.valueRef} ⇄ {s.b.valueRef} · {timeAgo(s.at)}
      </p>
    </li>
  )
}

function AreaCard({ a }: { a: AreaRead }) {
  return (
    <li className={cn('flex flex-col gap-2 rounded-xl border p-3', a.yours ? 'border-live/50 bg-live/5' : 'border-border bg-card')}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{hoodName(a.neighborhood)}</h3>
        {a.yours && <span className="rounded-full bg-live/15 px-2 py-1 text-[11px] font-medium text-live">Your area</span>}
      </div>
      <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
        <dt className="text-muted-foreground">Live matching</dt>
        <dd className="text-right font-mono">{a.liveMatching} <span className="text-muted-foreground">of {a.liveAll} up</span></dd>
        <dt className="text-muted-foreground">Swapped this week</dt>
        <dd className="text-right font-mono">{a.swapsWeekMatching} <span className="text-muted-foreground">of {a.swapsWeekAll}</span></dd>
        <dt className="text-muted-foreground">Typical value ref</dt>
        <dd className="text-right font-mono text-value">{rng(a.value) ?? <span className="text-muted-foreground">no read yet</span>}</dd>
      </dl>
      {a.pairs.length > 0 ? (
        <ul className="flex flex-col gap-1 text-xs text-muted-foreground">
          {a.pairs.map((s) => (
            <li key={s.at + s.a.title}>&ldquo;{s.a.title}&rdquo; ⇄ &ldquo;{s.b.title}&rdquo;</li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-muted-foreground">No matching swap here this week{a.liveAll === 0 ? ' and nothing up yet' : ''}.</p>
      )}
    </li>
  )
}
