'use client'

import { ShieldAlert } from 'lucide-react'
import { CONDITIONS, CONDITION_HELP, NEW_ONLY_NOTE, normalizeCondition } from '@/lib/catalog'
import { cn } from '@/lib/utils'

/**
 * Universal condition tiers (New / Like New / Lightly Used / Used). For medical, food, drinks, hygiene and
 * safety-sensitive items the choice locks to New & untouched with a clear safety note.
 */
export function ConditionField({
  value,
  onChange,
  newOnly,
  name = 'condition',
  compact = false,
}: {
  value: string
  onChange: (v: string) => void
  newOnly: boolean
  name?: string
  compact?: boolean
}) {
  const current = newOnly ? 'New' : (normalizeCondition(value) ?? 'Lightly Used')
  return (
    <div className="flex min-w-0 flex-col gap-1.5" data-testid="condition-field">
      <span className="text-sm font-medium">Condition</span>
      <input type="hidden" name={name} value={current} />
      <div role="radiogroup" aria-label="Condition" className="grid grid-cols-2 gap-2">
        {CONDITIONS.map((c) => {
          const selected = current === c
          const locked = newOnly && c !== 'New'
          return (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-disabled={locked}
              disabled={locked}
              title={CONDITION_HELP[c]}
              onClick={() => onChange(c)}
              className={cn(
                'min-h-11 rounded-lg border px-2 text-sm font-semibold transition-colors',
                selected ? 'border-live bg-live/15 text-live' : 'border-border bg-card text-foreground',
                locked && 'cursor-not-allowed opacity-40',
              )}
            >
              {c}
            </button>
          )
        })}
      </div>
      {newOnly ? (
        <p role="note" data-testid="condition-new-only" className="flex items-start gap-2 rounded-lg border border-value/50 bg-value/10 p-2 text-xs leading-relaxed text-value">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0 break-words">{NEW_ONLY_NOTE}</span>
        </p>
      ) : (
        !compact && <p className="text-xs leading-relaxed text-muted-foreground">{CONDITION_HELP[current]}. All condition tiers are welcome on Evenzo.</p>
      )}
    </div>
  )
}
