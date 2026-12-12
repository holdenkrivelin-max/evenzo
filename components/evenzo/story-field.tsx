'use client'

import { STORY_MAX, STORY_MIN, STORY_MESSAGE, STORY_PROMPT } from '@/lib/validation'
import { inputClass } from './bits'

/** Required "Item Story & Significance" field shown on every listing form (individuals and businesses alike). */
export function StoryField({ value, onChange, showError }: { value: string; onChange: (v: string) => void; showError: boolean }) {
  const len = value.replace(/\s+/g, ' ').trim().length
  return (
    <div className="flex flex-col gap-1.5" data-testid="story-field">
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">
          Item Story &amp; Significance <span className="text-primary">(required)</span>
        </span>
        <textarea
          name="story"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={STORY_MAX}
          rows={3}
          placeholder={STORY_PROMPT}
          aria-invalid={showError}
          className={inputClass}
        />
      </label>
      <span className="text-xs text-muted-foreground">{len >= STORY_MIN ? 'Great — that tells traders why it matters.' : `At least ${STORY_MIN} characters (${len}/${STORY_MIN}) — a real story gives the other side a reason to trade.`}</span>
      {showError && len < STORY_MIN && <p role="alert" data-testid="story-error" className="text-sm text-destructive">{STORY_MESSAGE}</p>}
    </div>
  )
}
