'use client'

import { BOROUGHS, getNeighborhood } from '@/lib/catalog'
import type { ItemTag } from '@/lib/types'
import { cn } from '@/lib/utils'

/** Stylized floor-at-night map of Evenzo coverage: all 5 NYC boroughs + Long Island (Nassau & Suffolk). No external map key. */
const SHAPES: Record<string, { d: string; lx: number; ly: number; short: string }> = {
  bronx: { d: 'M138 14 L178 10 L190 40 L166 58 L142 48 Z', lx: 163, ly: 34, short: 'Bronx' },
  manhattan: { d: 'M122 40 L136 34 L146 108 L132 142 L120 136 L117 92 Z', lx: 98, ly: 92, short: 'Manhattan' },
  queens: { d: 'M152 62 L204 52 L228 82 L222 140 L188 146 L154 128 L148 96 Z', lx: 188, ly: 100, short: 'Queens' },
  brooklyn: { d: 'M118 152 L152 132 L186 148 L190 186 L152 204 L116 188 Z', lx: 152, ly: 172, short: 'Brooklyn' },
  'staten-island': { d: 'M36 172 L70 150 L98 166 L92 202 L56 214 L34 196 Z', lx: 66, ly: 186, short: 'Staten Is.' },
  nassau: { d: 'M232 72 L292 64 L296 150 L226 150 Z', lx: 262, ly: 110, short: 'Nassau' },
  suffolk: { d: 'M300 62 L396 40 L392 128 L332 152 L300 150 Z', lx: 346, ly: 100, short: 'Suffolk' },
}

export function CoverageMap({ items, value, onChange }: { items: ItemTag[]; value: string; onChange: (v: string) => void }) {
  const counts = new Map<string, number>()
  for (const i of items) {
    if (i.status !== 'available') continue
    const b = getNeighborhood(i.owner.neighborhood)?.borough
    if (b) counts.set(b, (counts.get(b) ?? 0) + 1)
  }
  const selected = value.startsWith('b:') ? value.slice(2) : value === 'all' ? null : getNeighborhood(value as never)?.borough ?? null
  const pick = (id: string) => onChange(selected === id && value.startsWith('b:') ? 'all' : 'b:' + id)
  return (
    <section aria-label="Evenzo floor coverage map" data-testid="coverage-map" className="flex min-w-0 flex-col gap-2 rounded-xl border border-live/30 bg-[#0B1226] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-live">Floor coverage · 5 boroughs + Long Island</p>
        <button type="button" onClick={() => onChange('all')} className={cn('min-h-11 rounded-full border px-3 text-sm', value === 'all' ? 'border-live bg-live text-[#0B1226] font-semibold' : 'border-border text-soft')}>Whole floor</button>
      </div>
      <svg viewBox="0 0 400 222" role="group" aria-label="Map of NYC and Long Island" className="h-auto w-full">
        <rect x="0" y="0" width="400" height="222" rx="14" fill="#0E1730" />
        {BOROUGHS.map((b) => {
          const s = SHAPES[b.id]
          const on = selected === b.id
          const n = counts.get(b.id) ?? 0
          return (
            <g key={b.id} role="button" tabIndex={0} aria-label={b.name + ' · ' + n + ' up for trade'} aria-pressed={on} data-testid={'map-' + b.id}
              onClick={() => pick(b.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(b.id) } }} className="cursor-pointer outline-none">
              <path d={s.d} fill={on ? '#10C79A' : n > 0 ? 'rgba(255,197,61,0.30)' : 'rgba(16,199,154,0.16)'} stroke={on ? '#F7F9FF' : '#10C79A'} strokeWidth={on ? 2.5 : 1.5} strokeLinejoin="round" />
              <text x={s.lx} y={s.ly} textAnchor="middle" fontSize="14" fontWeight="700" fill={on ? '#0B1226' : '#F7F9FF'} style={{ pointerEvents: 'none' }}>{s.short}</text>
              <text x={s.lx} y={s.ly + 16} textAnchor="middle" fontSize="13" fill={on ? '#0B1226' : '#FFC53D'} style={{ pointerEvents: 'none' }}>{n} up</text>
            </g>
          )
        })}
      </svg>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Pick an area on the map">
        {BOROUGHS.map((b) => (
          <button key={b.id} type="button" onClick={() => pick(b.id)} aria-pressed={selected === b.id} data-testid={'map-chip-' + b.id}
            className={cn('min-h-11 rounded-full border px-3 text-sm', selected === b.id ? 'border-live bg-live font-semibold text-[#0B1226]' : 'border-border text-soft')}>
            {b.name} · {counts.get(b.id) ?? 0}
          </button>
        ))}
      </div>
      <p className="text-sm text-soft">No restrictions — every borough and both Long Island counties trade on one floor. Counts are real live listings.</p>
    </section>
  )
}
