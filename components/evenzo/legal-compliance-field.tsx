'use client'

import { Scale } from 'lucide-react'
import { LEGAL_CHECKBOX, UNIVERSAL_RULES, legalGuidelineFor } from '@/lib/legal-guidelines'
import { cn } from '@/lib/utils'
import { useLegalHub } from './legal-hub'

/** Compact Legal & Safety strip + required acknowledgement, shared by every listing form. Follows the selected / placed category. */
export function LegalComplianceField({ categoryId, checked, onChange, missing }: { categoryId?: string; checked: boolean; onChange: (v: boolean) => void; missing?: boolean }) {
  const hub = useLegalHub()
  const g = legalGuidelineFor(categoryId)
  const rules = g ? g.short : [UNIVERSAL_RULES[0].body, UNIVERSAL_RULES[2].title + '. ' + UNIVERSAL_RULES[2].body]
  return (
    <section aria-label="Legal and safety rules" data-testid="legal-strip" data-category={g?.categoryId ?? ''} className="flex min-w-0 flex-col gap-3 rounded-xl border border-value/50 bg-value/5 p-3">
      <p className="flex items-center gap-2 text-sm font-semibold text-value">
        <Scale className="size-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0 break-words" data-testid="legal-strip-title">Legal &amp; safety · {g ? g.categoryName : 'all categories'}</span>
      </p>
      <ul className="flex flex-col gap-1 pl-4 text-sm leading-relaxed text-foreground/90" style={{ listStyleType: 'disc' }} data-testid="legal-strip-rules">
        {rules.map((r) => (<li key={r} className="break-words">{r}</li>))}
      </ul>
      <button type="button" onClick={() => hub.open(g?.categoryId)} data-testid="legal-strip-hub" className="min-h-11 self-start rounded-lg border border-value/60 px-3 text-sm font-semibold text-value">View Full Legal Hub</button>
      <label className={cn('flex min-h-11 items-start gap-3 rounded-lg border bg-surface px-3 py-3 text-sm leading-relaxed', missing ? 'border-destructive' : 'border-border')} data-testid="legal-confirm">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-6 shrink-0 accent-[var(--live)]" aria-label="Confirm legal guidelines" />
        <span className="min-w-0 break-words">{LEGAL_CHECKBOX}</span>
      </label>
    </section>
  )
}
