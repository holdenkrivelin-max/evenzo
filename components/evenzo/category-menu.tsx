'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { BRAND_TIERS_NOTE, CATEGORIES, type CategoryId, type MicroId } from '@/lib/catalog'
import type { FloorPayload } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Pct, Sheet } from './bits'

export function CategoryMenu({
  open,
  onClose,
  floor,
  onPick,
  onDrops,
}: {
  open: boolean
  onClose: () => void
  floor: FloorPayload | undefined
  onPick: (category: CategoryId | null, micro: MicroId | null) => void
  onDrops?: () => void
}) {
  const [expanded, setExpanded] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const lq = q.trim().toLowerCase()
  const shown = CATEGORIES.map((c) => ({ c, micros: c.micros.filter((m) => !lq || c.name.toLowerCase().includes(lq) || m.name.toLowerCase().includes(lq) || m.words.some((w) => w.startsWith(lq))) })).filter((x) => x.micros.length)
  return (
    <Sheet open={open} onClose={onClose} title="Main menu · every category" side="left">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search categories & micro categories" aria-label="Search categories" className="mb-2 min-h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm" />
      {onDrops && (
        <button type="button" onClick={onDrops} className="mb-2 flex min-h-12 w-full items-center justify-between gap-2 rounded-lg bg-offer px-3 text-left text-sm font-semibold text-offer-foreground">
          <span>Drops &amp; Sample-Sale Trades</span>
          <span className="font-mono text-xs">{floor?.drops.filter((d) => d.status !== 'closed').length ?? 0} live</span>
        </button>
      )}
      <p className="mb-2 text-xs leading-relaxed text-muted-foreground" data-testid="brand-tiers-note">{BRAND_TIERS_NOTE}</p>
      <button type="button" onClick={() => onPick(null, null)} className="mb-2 min-h-11 w-full rounded-lg bg-secondary px-3 text-left text-sm font-medium">
        Walk the whole floor
      </button>
      <ul className="flex flex-col">
        {shown.length === 0 && <li className="py-3 text-sm text-muted-foreground">No category matches “{q}”.</li>}
        {shown.map(({ c, micros }) => {
          const stat = floor?.stats.categories.find((s) => s.category === c.id)
          const isOpen = expanded === c.id || !!lq
          return (
            <li key={c.id} className="border-b border-border">
              <div className="flex items-center">
                <button type="button" onClick={() => onPick(c.id, null)} className="flex min-h-12 flex-1 items-center justify-between gap-2 pr-2 text-left">
                  <span className="text-sm font-medium">{c.name}</span>
                  <span className="flex items-center gap-2 text-xs text-muted-foreground">
                    {stat?.listed ?? 0} up · <Pct value={stat?.weekShare ?? null} label="wk" />
                  </span>
                </button>
                <button
                  type="button"
                  aria-label={`${isOpen ? 'Hide' : 'Show'} ${c.name} micro categories`}
                  aria-expanded={isOpen}
                  onClick={() => setExpanded(isOpen ? null : c.id)}
                  className="flex size-11 items-center justify-center text-muted-foreground"
                >
                  <ChevronDown className={cn('size-4 transition-transform', isOpen && 'rotate-180')} aria-hidden="true" />
                </button>
              </div>
              {isOpen && (
                <ul className="flex flex-col pb-2 pl-3">
                  {micros.map((m) => {
                    const ms = floor?.stats.micros.find((s) => s.micro === m.id)
                    return (
                      <li key={m.id}>
                        <button type="button" onClick={() => onPick(c.id, m.id as MicroId)} className="flex min-h-11 w-full items-center justify-between gap-2 text-left text-sm text-muted-foreground">
                          <span>{m.name}</span>
                          <span className="flex items-center gap-2 text-xs">
                            {ms?.listed ?? 0} up · <Pct value={ms?.dayShare ?? null} label="day" />
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </li>
          )
        })}
      </ul>
    </Sheet>
  )
}
