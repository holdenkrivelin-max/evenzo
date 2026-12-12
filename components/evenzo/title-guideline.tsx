'use client'

import { useMemo } from 'react'
import { classifyItem, guidelineFor, requiresNewUntouchedCondition } from '@/lib/catalog'

/** The category guideline (cleanliness / safety / freshness) that applies to an item title, as Beck would place it. */
export function useTitleGuideline(title: string, categoryHint?: string) {
  return useMemo(() => {
    const t = title.trim()
    if (t.length < 2) return { guideline: null, categoryId: '', newOnly: false }
    const hint = categoryHint && categoryHint !== 'any' ? categoryHint : undefined
    const p = classifyItem(t.slice(0, 60), undefined, hint)
    return { guideline: guidelineFor(p.category, p.micro, t), categoryId: p.category as string, newOnly: requiresNewUntouchedCondition(p.category, t, p.micro) }
  }, [title, categoryHint])
}
