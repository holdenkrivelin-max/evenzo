'use client'

import { useState } from 'react'
import { STORY_MAX } from '@/lib/validation'
import { DESCRIPTION_MIN, descriptionProblem, getDescriptionPrompt } from '@/lib/item-description'
import { inputClass } from './bits'

/** Required "Item Story & Specifics" field on every listing form: category-tailored prompt + inline guard against blank / generic / title-only text. */
export function StoryField({ value, onChange, showError, title, category }: { value: string; onChange: (v: string) => void; showError: boolean; title?: string; category?: string }) {
  const [touched, setTouched] = useState(false)
  const len = value.replace(/\s+/g, ' ').trim().length
  const problem = descriptionProblem(value, { title, category })
  const showProblem = problem && (showError || (touched && len > 0))
  const prompt = getDescriptionPrompt(category)
  return (
    <div className="flex flex-col gap-1.5" data-testid="story-field">
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">
          Item Story &amp; Specifics <span className="text-primary">(required)</span>
        </span>
        <span data-testid="specifics-prompt" className="text-sm text-muted-foreground">{prompt}</span>
        <textarea
          name="story"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => setTouched(true)}
          maxLength={STORY_MAX}
          rows={3}
          placeholder="Real specifics only — what it is, its exact condition, what is included, and why it matters."
          aria-invalid={!!showProblem}
          className={inputClass}
        />
      </label>
      <span className="text-xs text-muted-foreground">{!problem ? 'Great — that gives traders real specifics.' : len < DESCRIPTION_MIN ? `At least ${DESCRIPTION_MIN} characters of real details (${len}/${DESCRIPTION_MIN}). No "good condition", "see photo" or "message me".` : "Needs real item specifics, not generic filler like \"good condition\" or \"see photo\"."}</span>
      {showProblem && <p role="alert" data-testid="story-error" className="text-sm text-destructive">{problem}</p>}
    </div>
  )
}
