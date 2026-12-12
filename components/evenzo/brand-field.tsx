'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { brandsFor, isKnownBrand, suggestBrands, OPEN_BRAND_OPTIONS } from '@/lib/brand-directory'
import { getCategory } from '@/lib/catalog'
import { cn } from '@/lib/utils'
import { inputClass } from './bits'

/**
 * Optional Brand / Maker field. Suggests popular brands for the selected category, autocompletes from the
 * all-categories directory, and accepts ANY custom brand, indie maker or "Unbranded / Handmade".
 * Renders a real <input name="brand"> so plain forms keep working; pass value/onChange to control it.
 */
export function BrandField({
  category,
  label = 'Brand / Maker',
  name = 'brand',
  value,
  onChange,
  compact,
}: {
  category?: string | null
  label?: string
  name?: string
  value?: string
  onChange?: (v: string) => void
  compact?: boolean
}) {
  const [inner, setInner] = useState('')
  const [focused, setFocused] = useState(false)
  const ref = useRef<HTMLInputElement>(null)
  const listId = useId()
  const v = value ?? inner
  const set = (next: string) => { setInner(next); onChange?.(next) }

  // A parent <form> reset clears the field too.
  useEffect(() => {
    const form = ref.current?.form
    if (!form) return
    const h = () => { setInner(''); onChange?.('') }
    form.addEventListener('reset', h)
    return () => form.removeEventListener('reset', h)
  }, [onChange])

  const catName = category ? getCategory(category)?.name : undefined
  const chips = useMemo(() => brandsFor(category, compact ? 6 : 10), [category, compact])
  const typed = v.trim()
  const sugg = useMemo(() => (typed ? suggestBrands(typed, category, 6).filter((b) => b.toLowerCase() !== typed.toLowerCase()) : []), [typed, category])
  const known = typed ? isKnownBrand(typed) : false
  const isOpen = (OPEN_BRAND_OPTIONS as readonly string[]).includes(typed)

  return (
    <div className="flex flex-col gap-2" data-testid="brand-field" data-category={category ?? ''}>
      <label className="flex flex-col gap-1.5 text-sm">
        <span className="flex items-baseline justify-between gap-2">
          <span className="font-medium">{label}</span>
          <span className="text-xs text-muted-foreground">Optional</span>
        </span>
        <input
          ref={ref}
          name={name}
          value={v}
          maxLength={40}
          autoComplete="off"
          onChange={(e) => set(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          placeholder={chips[0] ? chips[0] + ', your own brand, or Unbranded' : 'Any brand, maker or Unbranded'}
          aria-describedby={listId}
          data-testid="brand-input"
          className={inputClass}
        />
      </label>
      {sugg.length > 0 && focused && (
        <ul role="listbox" aria-label="Brand suggestions" data-testid="brand-suggestions" className="flex flex-wrap gap-2">
          {sugg.map((b) => (
            <li key={b}>
              <button type="button" role="option" aria-selected="false" onMouseDown={(e) => e.preventDefault()} onClick={() => set(b)} className="min-h-11 rounded-full border border-live/50 bg-live/10 px-4 text-sm text-live">
                {b}
              </button>
            </li>
          ))}
        </ul>
      )}
      <p id={listId} className="text-xs leading-relaxed text-muted-foreground" data-testid="brand-hint">
        {typed
          ? known || isOpen
            ? 'Brand recognized — saved on your item.'
            : 'Custom brand or maker — saved exactly as you typed it.'
          : (catName ? 'Popular in ' + catName.split(/[,(&—]/)[0].trim() + ': tap one, ' : 'Tap one, ') + 'type any brand, or pick Unbranded.'}
      </p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Suggested brands" data-testid="brand-chips">
        {chips.map((b) => (
          <BrandChip key={b} active={typed.toLowerCase() === b.toLowerCase()} onClick={() => set(typed.toLowerCase() === b.toLowerCase() ? '' : b)}>{b}</BrandChip>
        ))}
        {OPEN_BRAND_OPTIONS.map((b) => (
          <BrandChip key={b} open active={typed.toLowerCase() === b.toLowerCase()} onClick={() => set(typed.toLowerCase() === b.toLowerCase() ? '' : b)}>{b}</BrandChip>
        ))}
      </div>
    </div>
  )
}

function BrandChip({ active, open, onClick, children }: { active: boolean; open?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      data-testid={open ? 'brand-chip-open' : 'brand-chip'}
      className={cn('min-h-11 whitespace-nowrap rounded-full border px-4 text-sm', active ? 'border-live bg-live/15 text-live' : open ? 'border-value/50 text-value' : 'border-border text-muted-foreground')}
    >
      {children}
    </button>
  )
}

/** Browse Popular Brands strip (Search): tap a brand to search it inside the selected category. */
export function BrandStrip({ category, active, onPick }: { category: string; active: string; onPick: (brand: string) => void }) {
  const brands = useMemo(() => brandsFor(category, 24), [category])
  if (brands.length === 0) return null
  return (
    <section aria-label="Browse Popular Brands" data-testid="brand-strip" className="flex flex-col gap-2">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Browse Popular Brands</p>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Popular brands">
        {brands.map((b) => (
          <button
            key={b}
            type="button"
            data-testid="brand-strip-chip"
            aria-pressed={active.trim().toLowerCase() === b.toLowerCase()}
            onClick={() => onPick(active.trim().toLowerCase() === b.toLowerCase() ? '' : b)}
            className={cn('min-h-11 shrink-0 whitespace-nowrap rounded-full border px-4 text-sm', active.trim().toLowerCase() === b.toLowerCase() ? 'border-value bg-value/15 text-value' : 'border-border text-muted-foreground')}
          >
            {b}
          </button>
        ))}
      </div>
    </section>
  )
}
