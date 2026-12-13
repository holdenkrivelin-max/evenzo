'use client'

import { useMemo, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { CATEGORIES, classifyItem, getCategory, getMicro, getNeighborhood, type CategoryId, type MicroId } from '@/lib/catalog'
import { AreaOptions } from './area-options'
import { BrandStrip } from './brand-field'
import { brandCategories } from '@/lib/brand-directory'
import type { FloorPayload, ItemTag } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Pct, SectionTitle, Trend, inputClass } from './bits'
import { Empty } from './floor-view'
import { useAskExperts } from './ask-context'
import { TradingPlacesGuide } from './trading-places-guide'
import { ItemTagCard } from './item-tag'
import { ShareButton } from './share'
import { CoverageMap } from './coverage-map'

export interface Filter {
  category: CategoryId | null
  micro: MicroId | null
}

function score(item: ItemTag, words: string[]) {
  if (words.length === 0) return 1
  const hay = `${item.title} ${item.brand ?? ''} ${item.model ?? ''} ${item.year ?? ''} ${item.itemType ?? ''} ${item.condition} ${item.size ?? ''} ${item.weight ?? ''} ${getMicro(item.micro)?.name} ${getCategory(item.category)?.name} ${item.store}`.toLowerCase()
  return words.reduce((s, w) => s + (hay.includes(w) ? 1 : 0), 0) / words.length
}

export function SearchView({
  floor,
  query,
  setQuery,
  filter,
  setFilter,
  onOffer,
  busyId,
}: {
  floor: FloorPayload
  query: string
  setQuery: (q: string) => void
  filter: Filter
  setFilter: (f: Filter) => void
  onOffer: (item: ItemTag) => void
  busyId: string | null
}) {
  const askExperts = useAskExperts()
  const [area, setArea] = useState('all')
  const words = query.toLowerCase().split(/\s+/).filter((w) => w.length > 1)
  const canOffer = floor.myItems.some((i) => i.status === 'available')

  const guess = useMemo(() => (query.trim() ? classifyItem(query) : null), [query])
  const brandMatches = useMemo(() => (query.trim() ? brandCategories(query).slice(0, 2) : []), [query])
  // A fresh search term reads against the item's REAL category: a carried-over category filter is reset when a new term starts.
  const pickedForQuery = useRef(false)
  const [carried, setCarried] = useState<Filter | null>(null)
  const onType = (v: string) => {
    if (!v.trim()) { pickedForQuery.current = false; setCarried(null) }
    else if (!pickedForQuery.current && (filter.category || filter.micro)) {
      const g = classifyItem(v)
      if (!(g.matched && g.category === filter.category)) { setCarried(filter); setFilter({ category: null, micro: null }) }
    }
    setQuery(v)
  }
  const pick = (f: Filter) => { if (query.trim()) pickedForQuery.current = true; setCarried(null); setFilter(f) }
  const guessFits = !!guess?.matched && (!filter.category || getMicro(guess.micro)?.category === filter.category)
  const readMicro = filter.micro ?? (guessFits ? guess!.micro : null)
  const microStat = readMicro ? floor.stats.micros.find((m) => m.micro === readMicro) : undefined
  const readCategory = filter.category ?? (guess?.matched ? guess.category : null)
  const catStat = readCategory ? floor.stats.categories.find((c) => c.category === readCategory) : undefined

  const results = floor.directory
    .filter((i) => i.status === 'available')
    .filter((i) => (filter.category ? i.category === filter.category : true))
    .filter((i) => (filter.micro ? i.micro === filter.micro : true))
    .filter((i) => (area === 'all' ? true : area.startsWith('b:') ? getNeighborhood(i.owner.neighborhood)?.borough === area.slice(2) : i.owner.neighborhood === area))
    .map((item, order) => ({ item, s: score(item, words), order }))
    .filter((r) => r.s > 0)
    .sort((a, b) => (a.item.owner.foundingNumber ?? 1e9) - (b.item.owner.foundingNumber ?? 1e9) || b.s - a.s || Number(b.item.owner.online) - Number(a.item.owner.online) || a.order - b.order)
    .map((r) => r.item)

  const activeCat = filter.category ? CATEGORIES.find((c) => c.id === filter.category) : null

  return (
    <div className="flex flex-col gap-4 py-4">
      <div className="flex flex-col gap-3 px-4">
        <label className="relative block">
          <span className="sr-only">Search the floor</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => onType(e.target.value)}
            data-testid="search-input"
            placeholder="Search an item — lamp, pokemon, bar stools…"
            className={cn(inputClass, 'pl-10')}
          />
        </label>

        <select aria-label="Area" value={area} onChange={(e) => setArea(e.target.value)} className={inputClass}>
          <option value="all">All NYC &amp; Long Island</option>
          <AreaOptions wholeBoroughs />
        </select>
        <CoverageMap items={floor.directory} value={area} onChange={setArea} />

        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Category">
          <Chip active={!filter.category} onClick={() => pick({ category: null, micro: null })}>All</Chip>
          {CATEGORIES.map((c) => (
            <Chip key={c.id} active={filter.category === c.id} onClick={() => pick({ category: c.id, micro: null })}>
              {c.name}
            </Chip>
          ))}
        </div>
        {filter.category && <BrandStrip category={filter.category} active={query} onPick={(b) => { pickedForQuery.current = true; setQuery(b) }} />}
        {carried?.category && query.trim() && !filter.category && (
          <p data-testid="search-carried" className="flex flex-wrap items-center gap-2 rounded-lg border border-live/30 bg-live/5 p-2 text-sm">
            <span>Reading “{query.trim()}” against its real category{readCategory ? ' · ' + (getCategory(readCategory)?.name ?? '') : ' across every category'}.</span>
            <button type="button" onClick={() => pick(carried)} className="min-h-11 rounded-full border border-border px-3 text-sm text-soft">Search only in {getCategory(carried.category)?.name}</button>
          </p>
        )}
        {brandMatches.length > 0 && (
          <section aria-label="Brand directory match" data-testid="brand-match" className="flex flex-col gap-2 rounded-xl border border-value/30 bg-value/5 p-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-value">Brand directory</p>
            {brandMatches.map((m) => (
              <div key={m.brand} className="flex flex-col gap-2">
                <p className="text-sm"><span className="font-semibold">{m.brand}</span> <span className="text-muted-foreground">trades in {m.categories.length === 1 ? '1 category' : m.categories.length + ' categories'} — tap to browse</span></p>
                <div className="flex flex-wrap gap-2">
                  {m.categories.slice(0, 6).map((cid) => (
                    <button
                      key={cid}
                      type="button"
                      data-testid="brand-match-cat"
                      onClick={() => pick({ category: cid as CategoryId, micro: null })}
                      className="min-h-11 rounded-full border border-value/50 px-4 text-left text-sm text-value"
                    >
                      {(getCategory(cid)?.name ?? cid).split(/[,(—]/)[0].trim()}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </section>
        )}
        {activeCat && (
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Micro category">
            {activeCat.micros.map((m) => (
              <Chip
                key={m.id}
                small
                active={filter.micro === m.id}
                onClick={() => pick({ category: activeCat.id, micro: filter.micro === m.id ? null : (m.id as MicroId) })}
              >
                {m.name}
              </Chip>
            ))}
          </div>
        )}
        {activeCat && (
          <div className="flex flex-wrap gap-2" data-testid="share-category-row">
            <ShareButton kind="category" id={activeCat.id} name={activeCat.name} label="Share Category" testid="share-category" />
            {filter.micro && <ShareButton kind="micro" id={activeCat.id} micro={filter.micro} name={getMicro(filter.micro)?.name ?? activeCat.name} label="Share Micro-Category" testid="share-micro" />}
          </div>
        )}
      </div>

      {filter.category === 'trading-places' && <TradingPlacesGuide className="mx-4" />}

      {(microStat || catStat) && (
        <section aria-label="Beck's read" className="mx-4 flex flex-col gap-2 rounded-xl border border-value/30 bg-value/5 p-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-value">Beck&apos;s read</p>
          <p className="text-sm font-medium">
            {readCategory && getCategory(readCategory)?.name}
            {readMicro && ` › ${getMicro(readMicro)?.name}`}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <Pct value={microStat?.dayShare ?? catStat?.dayShare ?? null} label="of today" />
            <Pct value={microStat?.weekShare ?? catStat?.weekShare ?? null} label="of the week" />
            <Trend value={microStat?.trend ?? catStat?.trend ?? null} />
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {microStat
              ? `${microStat.listed} listed · ${microStat.onlineTraders} traders online in it now`
              : 'Pick a micro category for the closer read.'}
            {(microStat?.weekShare ?? catStat?.weekShare) === null && ' Nothing in it has traded yet, so there is no read — honestly.'}
          </p>
        </section>
      )}

      {askExperts && (query.trim() || filter.category || filter.micro) && (
        <div className="mx-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => askExperts({ item: query.trim(), category: readCategory ?? filter.category ?? '', micro: readMicro ?? filter.micro ?? '', expert: 'beck' })}
            className="flex min-h-12 items-center justify-between gap-2 rounded-xl border border-live/50 bg-live/10 px-4 text-left text-sm font-semibold text-live"
          >
            <span>Ask Beck · find trade matches</span>
            <span aria-hidden="true">→</span>
          </button>
          <button
            type="button"
            onClick={() => askExperts({ item: query.trim(), category: readCategory ?? filter.category ?? '', micro: readMicro ?? filter.micro ?? '', expert: 'becka' })}
            className="flex min-h-12 items-center justify-between gap-2 rounded-xl border border-value/50 bg-value/10 px-4 text-left text-sm font-semibold text-value"
          >
            <span>Ask Becka · brand &amp; area value read</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      )}

      <SectionTitle>Becka&apos;s matches · {results.length}</SectionTitle>
      {results.length === 0 ? (
        <Empty>
          No match up on the floor yet{filter.micro ? ` in ${getMicro(filter.micro)?.name}` : ''}. Try the next category over, or
          post yours with the Plus so the next trader finds it.
        </Empty>
      ) : (
        <ul className="flex flex-col gap-3 px-4">
          {results.map((item) => (
            <li key={item.id}>
              <ItemTagCard item={item} onOffer={onOffer} canOffer={canOffer} busy={busyId === item.id} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Chip({ active, onClick, children, small }: { active: boolean; onClick: () => void; children: React.ReactNode; small?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'shrink-0 whitespace-nowrap rounded-full border px-4 text-sm',
        'min-h-11',
        active ? 'border-live bg-live/15 text-live' : 'border-border text-muted-foreground',
      )}
    >
      {children}
    </button>
  )
}
