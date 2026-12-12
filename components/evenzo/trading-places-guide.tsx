'use client'

import { ArrowDown, Home, Scale } from 'lucide-react'
import { PLACES_LEGAL_CHECKBOX, PLACES_LEGAL_POINTS, TRADING_PLACES_STEPS, getCategory } from '@/lib/catalog'
import { cn } from '@/lib/utils'

export const TRADING_PLACES_GUIDE_ID = 'trading-places-guide'

/** Mandatory plain-language legal disclaimer: shown on the guide and on the Post form. */
export function PlacesLegalNotice({ className }: { className?: string }) {
  return (
    <aside aria-label="Trading Places legal notice" data-testid="places-legal-notice" className={cn('flex min-w-0 flex-col gap-2 rounded-xl border-2 border-value/60 bg-value/10 p-3', className)}>
      <p className="flex items-center gap-2 text-sm font-bold text-value">
        <Scale className="size-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0 break-words">Legal notice · please read</span>
      </p>
      <ul className="flex flex-col gap-1.5 pl-4 text-sm leading-relaxed text-foreground/90" style={{ listStyleType: 'disc' }}>
        {PLACES_LEGAL_POINTS.map((p) => (
          <li key={p} className="break-words">{p}</li>
        ))}
      </ul>
    </aside>
  )
}

/** The required confirmation checkbox (44px+ tap target) on every Trading Places listing form. */
export function PlacesLegalCheckbox({ checked, onChange, missing }: { checked: boolean; onChange: (v: boolean) => void; missing?: boolean }) {
  return (
    <label className={cn('flex min-h-11 items-start gap-3 rounded-lg border bg-surface px-3 py-3 text-sm leading-relaxed', missing ? 'border-destructive' : 'border-border')} data-testid="places-legal-confirm">
      <input type="checkbox" name="placesLegalAccepted" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-6 shrink-0 accent-[var(--live)]" />
      <span className="min-w-0 break-words">{PLACES_LEGAL_CHECKBOX}</span>
    </label>
  )
}

/** Visual 5-step "How Trading Places Works" schematic: step badges joined by directional connectors, stacked on every screen. */
export function TradingPlacesGuide({ withLegal = true, className }: { withLegal?: boolean; className?: string }) {
  return (
    <section id={TRADING_PLACES_GUIDE_ID} aria-labelledby="trading-places-guide-title" data-testid="trading-places-guide" className={cn('flex min-w-0 scroll-mt-20 flex-col gap-3 rounded-2xl border-2 border-live/50 bg-card p-4 text-foreground', className)}>
      <div className="flex flex-col items-start gap-2">
        <h2 id="trading-places-guide-title" className="text-xl font-bold leading-tight">How Trading Places Works</h2>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-live/60 bg-live/15 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-live">
          <Home className="size-3.5" aria-hidden="true" /> Reciprocal swaps only · zero cash, zero rent
        </span>
        <p className="text-sm leading-relaxed text-soft">Homes, apartments, stays and studios swap for each other, one-for-one. Five steps from verified to Trade Stamp.</p>
      </div>
      <ol className="flex flex-col" data-testid="trading-places-steps">
        {TRADING_PLACES_STEPS.map((s, i) => (
          <li key={s.n} className="flex min-w-0 flex-col items-stretch" data-testid="trading-places-step">
            <div className="flex min-w-0 items-start gap-3 rounded-xl border border-live/40 bg-live/5 p-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-offer text-base font-bold text-offer-foreground" aria-label={'Step ' + s.n}>{s.n}</span>
              <div className="flex min-w-0 flex-col gap-1">
                <h3 className="break-words text-base font-semibold leading-snug">{s.title}</h3>
                <p className="break-words text-sm leading-relaxed text-soft">{s.body}</p>
              </div>
            </div>
            {i < TRADING_PLACES_STEPS.length - 1 && (
              <span className="flex h-8 items-center justify-center text-live" aria-hidden="true" data-testid="trading-places-connector">
                <ArrowDown className="size-5" />
              </span>
            )}
          </li>
        ))}
      </ol>
      {withLegal && <PlacesLegalNotice />}
    </section>
  )
}

/** Compact discovery callout for the Live Floor and Ask / Trade Read. */
export function TradingPlacesFloorCard({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="px-4">
      <button type="button" onClick={onOpen} data-testid="floor-places-card" className="flex min-h-14 w-full flex-col items-start gap-1 rounded-xl border-2 border-live/60 bg-live/10 px-4 py-3 text-left">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-live">
          <Home className="size-3.5" aria-hidden="true" /> {getCategory('trading-places')?.name}
        </span>
        <span className="text-sm font-bold leading-snug text-foreground">
          Swap homes, apartments, stays &amp; studios — zero cash, zero rent. How Trading Places works <span className="text-live">→</span>
        </span>
      </button>
    </div>
  )
}
