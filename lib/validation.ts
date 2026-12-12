// Shared (server + client) listing rules: every item carries a real photo and a real story.
export const STORY_MIN = 15
export const STORY_MAX = 280
export const STORY_MESSAGE = 'Add a real story behind this item (at least 15 characters) so traders know its significance.'
export const STORY_PROMPT = "What's the story behind this item? Where did it come from, why does it matter, or how was it used? (Required for individuals & businesses)"

/** Returns an error message when the story is blank or too short to be a real story, otherwise null. */
export function storyProblem(story: unknown): string | null {
  const text = typeof story === 'string' ? story.replace(/\s+/g, ' ').trim() : ''
  return text.length >= STORY_MIN ? null : STORY_MESSAGE
}

// Condition tiers & the New-only safety rule live in catalog.ts (shared by server and client); re-exported here.
export { CONDITIONS, NEW_ONLY_MESSAGE, NEW_ONLY_NOTE, conditionSafetyProblem, normalizeCondition, requiresNewUntouchedCondition } from './catalog'
