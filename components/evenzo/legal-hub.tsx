'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { ArrowLeft, Ban, ChevronRight, Scale, Search, ShieldCheck, X } from 'lucide-react'
import { CATEGORIES } from '@/lib/catalog'
import { LEGAL_GROUPS, PROHIBITED_ITEMS, UNIVERSAL_RULES, allLegalGuidelines, type LegalGroupId } from '@/lib/legal-guidelines'
import { cn } from '@/lib/utils'

/** The Legal & Trade Guidelines Hub: universal rules, prohibited items and a searchable guideline for every category. */
export function LegalHub({ initialCategory, standalone = false }: { initialCategory?: string; standalone?: boolean }) {
  const [q, setQ] = useState('')
  const [group, setGroup] = useState<LegalGroupId | 'all'>('all')
  const all = useMemo(() => allLegalGuidelines(), [])
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return all.filter((g) => (group === 'all' || g.groupId === group) && (!needle || (g.categoryName + ' ' + g.groupLabel + ' ' + g.headline + ' ' + g.rules.join(' ')).toLowerCase().includes(needle)))
  }, [all, q, group])

  useEffect(() => {
    if (!initialCategory) return
    const el = document.getElementById('legal-cat-' + initialCategory)
    if (el) el.scrollIntoView({ block: 'start' })
  }, [initialCategory])

  return (
    <div className="flex min-w-0 flex-col gap-5" data-testid="legal-hub">
      <div className="flex min-w-0 flex-col gap-2">
        <h1 className="flex items-center gap-2 text-2xl font-bold leading-tight"><Scale className="size-6 shrink-0 text-live" aria-hidden="true" /> <span className="min-w-0 break-words">Legal &amp; Trade Guidelines</span></h1>
        <p className="text-sm leading-relaxed text-soft">One clear set of rules for every Evenzo category. Every listing is confirmed against these before it goes up. {CATEGORIES.length} categories covered.</p>
      </div>

      <section aria-labelledby="legal-universal-title" className="flex min-w-0 flex-col gap-3 rounded-2xl border-2 border-live/50 bg-card p-4" data-testid="legal-universal">
        <h2 id="legal-universal-title" className="flex items-center gap-2 text-lg font-bold"><ShieldCheck className="size-5 shrink-0 text-live" aria-hidden="true" /> Universal Evenzo Rules</h2>
        <ol className="flex flex-col gap-2.5">
          {UNIVERSAL_RULES.map((r, i) => (
            <li key={r.title} data-testid="legal-universal-rule" className="flex min-w-0 gap-3">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-live/20 text-sm font-bold text-live" aria-hidden="true">{i + 1}</span>
              <p className="min-w-0 break-words text-sm leading-relaxed text-foreground"><span className="font-semibold">{r.title}.</span> <span className="text-soft">{r.body}</span></p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="legal-prohibited-title" className="flex min-w-0 flex-col gap-3 rounded-2xl border-2 border-offer/50 bg-offer/5 p-4" data-testid="legal-prohibited">
        <h2 id="legal-prohibited-title" className="flex items-center gap-2 text-lg font-bold text-offer"><Ban className="size-5 shrink-0" aria-hidden="true" /> Prohibited on Evenzo</h2>
        <ul className="flex flex-col gap-1.5 pl-5 text-sm leading-relaxed text-foreground" style={{ listStyleType: 'disc' }}>
          {PROHIBITED_ITEMS.map((p) => (<li key={p} data-testid="legal-prohibited-item" className="break-words">{p}</li>))}
        </ul>
      </section>

      <section aria-labelledby="legal-cats-title" className="flex min-w-0 flex-col gap-3">
        <h2 id="legal-cats-title" className="text-lg font-bold">Category-by-Category Guidelines</h2>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">Search categories or rules</span>
          <span className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Watches, sealed, title, authentic…" data-testid="legal-search" className="h-12 w-full rounded-lg border border-input bg-background pl-10 pr-3 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </span>
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by guideline group">
          {[{ id: 'all', label: 'All' } as const, ...LEGAL_GROUPS.map((g) => ({ id: g.id, label: g.label }))].map((g) => (
            <button key={g.id} type="button" onClick={() => setGroup(g.id)} aria-pressed={group === g.id} data-testid="legal-filter" className={cn('min-h-11 rounded-full border px-3 text-sm font-semibold', group === g.id ? 'border-live bg-live text-live-foreground' : 'border-border bg-card text-foreground')}>{g.label}</button>
          ))}
        </div>
        <p className="text-sm text-muted-foreground" aria-live="polite" data-testid="legal-count">Showing {shown.length} of {all.length} categories</p>
        <ul className="flex flex-col gap-2" data-testid="legal-categories">
          {shown.map((g) => (
            <li key={g.categoryId} id={'legal-cat-' + g.categoryId} data-testid="legal-category" data-category={g.categoryId} className="min-w-0 scroll-mt-20 rounded-xl border border-border bg-card">
              <details open={initialCategory === g.categoryId || undefined} className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-3 py-2">
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="break-words text-base font-semibold leading-snug">{g.categoryName}</span>
                    <span className="break-words text-sm text-live">{g.headline}</span>
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-90" aria-hidden="true" />
                </summary>
                <div className="flex min-w-0 flex-col gap-2 border-t border-border px-3 pb-3 pt-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-value">{g.groupLabel}</p>
                  <ul className="flex flex-col gap-1.5 pl-5 text-sm leading-relaxed text-foreground" style={{ listStyleType: 'disc' }}>
                    {g.rules.map((r) => (<li key={r} className="break-words">{r}</li>))}
                  </ul>
                </div>
              </details>
            </li>
          ))}
        </ul>
        {shown.length === 0 && <p className="rounded-lg border border-border bg-card p-3 text-sm text-soft">No category matches that search. Clear it to see all {all.length} categories.</p>}
      </section>

      <p className="rounded-xl border border-border bg-surface p-3 text-sm leading-relaxed text-soft" data-testid="legal-disclaimer">Evenzo connects traders. It is not a broker, insurer or legal advisor. These guidelines are plain-language community rules, not legal advice. Check your own legal obligations before you trade.</p>
      {standalone && (
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 self-start rounded-lg border border-border px-4 text-sm font-semibold"><ArrowLeft className="size-4" aria-hidden="true" /> Back to the Evenzo floor</Link>
      )}
    </div>
  )
}

type Ctx = { open: (categoryId?: string) => void }
const LegalHubContext = createContext<Ctx | null>(null)

/** Opens the Hub as a full-screen in-app overlay (keeps any half-filled listing form intact). */
export function useLegalHub(): Ctx {
  const c = useContext(LegalHubContext)
  return c ?? { open: () => { window.open('/legal', '_blank', 'noopener') } }
}

export function LegalHubProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ open: boolean; category?: string }>({ open: false })
  const open = useCallback((categoryId?: string) => setState({ open: true, category: categoryId || undefined }), [])
  const close = useCallback(() => setState({ open: false }), [])
  useEffect(() => {
    if (!state.open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [state.open, close])
  const value = useMemo(() => ({ open }), [open])
  return (
    <LegalHubContext.Provider value={value}>
      {children}
      {state.open && (
        <div className="fixed inset-0 z-[80] overflow-y-auto overflow-x-hidden bg-background text-foreground" role="dialog" aria-modal="true" aria-label="Legal & Trade Guidelines Hub" data-testid="legal-hub-overlay">
          <div className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 pb-10 pt-[max(0.75rem,env(safe-area-inset-top))]">
            <div className="sticky top-0 z-10 -mx-4 flex items-center justify-between border-b border-border bg-background/95 px-4 py-2 backdrop-blur">
              <p className="text-base font-semibold">Evenzo · Legal Hub</p>
              <button type="button" onClick={close} aria-label="Close Legal Hub" data-testid="legal-hub-close" className="flex size-11 items-center justify-center rounded-full border border-border"><X className="size-5" aria-hidden="true" /></button>
            </div>
            <LegalHub initialCategory={state.category} />
            <button type="button" onClick={close} className="min-h-12 rounded-lg bg-live font-semibold text-live-foreground">Back to Evenzo</button>
          </div>
        </div>
      )}
    </LegalHubContext.Provider>
  )
}

/** Compact entry card used on Profile and Ask / Trade Read. */
export function LegalHubCard({ className }: { className?: string }) {
  const hub = useLegalHub()
  return (
    <div className={cn('px-4', className)}>
      <button type="button" onClick={() => hub.open()} data-testid="legal-hub-card" className="flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border-2 border-live/50 bg-live/10 px-4 py-3 text-left">
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-live"><Scale className="size-3.5" aria-hidden="true" /> Legal &amp; Trade Guidelines</span>
          <span className="text-sm font-semibold leading-snug text-foreground">Rules for every category: lawful, authentic, trade-only.</span>
        </span>
        <ChevronRight className="size-5 shrink-0 text-live" aria-hidden="true" />
      </button>
    </div>
  )
}
