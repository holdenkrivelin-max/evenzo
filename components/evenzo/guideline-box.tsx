'use client'

import { ShieldCheck } from 'lucide-react'
import { getCategory, todayISO, type Guideline } from '@/lib/catalog'
import { Field, inputClass } from './bits'

/** The category's cleanliness / safety / freshness guideline: required confirmation plus the Best-By date when it applies. */
export function GuidelineBox({
  guideline,
  categoryId,
  confirmed,
  onConfirm,
  expiresOn,
  onExpires,
}: {
  guideline: Guideline
  categoryId: string
  confirmed: boolean
  onConfirm: (v: boolean) => void
  expiresOn: string
  onExpires: (v: string) => void
}) {
  const name = getCategory(categoryId)?.name ?? 'category'
  return (
    <section aria-label={name + ' guidelines'} className="flex min-w-0 flex-col gap-3 rounded-xl border border-live/40 bg-live/5 p-3" data-testid="guideline-box">
      <p className="flex items-center gap-2 text-sm font-semibold text-live">
        <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0 break-words">{name} guidelines · {guideline.title}</span>
      </p>
      <ul className="flex flex-col gap-1 pl-4 text-xs leading-relaxed text-foreground/90" style={{ listStyleType: 'disc' }}>
        {guideline.rules.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      {guideline.expiry !== 'none' && (
        <Field label={guideline.expiryLabel + (guideline.expiry === 'required' ? '' : ' (optional)')} hint={guideline.expiry === 'required' ? 'Required — must be today or later' : 'Must be today or later when given'}>
          <input name="expiresOn" type="date" min={todayISO()} value={expiresOn} onChange={(e) => onExpires(e.target.value)} className={inputClass} />
        </Field>
      )}
      <label className="flex min-h-11 items-start gap-3 text-sm">
        <input type="checkbox" name="guidelineConfirmed" checked={confirmed} onChange={(e) => onConfirm(e.target.checked)} className="mt-1 size-5 shrink-0 accent-[var(--live)]" />
        <span className="min-w-0 break-words">I confirm this item meets the {name} guidelines above.</span>
      </label>
    </section>
  )
}
