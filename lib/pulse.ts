// Evenzo Live Pulse + Trader Suggestions: shared types and helpers. Real app events only — nothing here invents data.

export type PulseKind = 'trade' | 'listing' | 'post' | 'joined'

export interface PulseParty {
  id: string
  name: string
  areaName: string
  boroughId: string
  boroughName: string
  foundingNumber?: number | null
}

export interface PulseEvent {
  id: string
  kind: PulseKind
  at: number
  /** America/New_York, e.g. "Dec 12, 4:07 PM ET". */
  atLabel: string
  actor: PulseParty
  counterpart?: PulseParty
  /** Trade: what the actor gave / what they got. Listing / post: the title. */
  itemA?: string
  itemB?: string
  categoryName?: string
  postLabel?: string
  areaName: string
  /** Every borough / county this event touches (used by My Area). */
  boroughIds: string[]
  safe: boolean
  spotName?: string
  line: string
}

export interface PulsePayload {
  events: PulseEvent[]
  serverTime: number
  viewer: { id: string; areaName: string; boroughId: string; boroughName: string } | null
}

export type SuggestionType = 'new_category' | 'app_feature' | 'safety_handoffs' | 'brand_catalog' | 'other'
export type SuggestionStatus = 'submitted_today' | 'building_today' | 'shipped'

export const SUGGESTION_TYPES: { id: SuggestionType; label: string }[] = [
  { id: 'new_category', label: 'New Category' },
  { id: 'app_feature', label: 'App Feature' },
  { id: 'safety_handoffs', label: 'Safety & Handoffs' },
  { id: 'brand_catalog', label: 'Brand / Catalog' },
  { id: 'other', label: 'Other' },
]
export const SUGGESTION_STATUSES: { id: SuggestionStatus; label: string }[] = [
  { id: 'submitted_today', label: 'Submitted Today' },
  { id: 'building_today', label: 'Building Today' },
  { id: 'shipped', label: 'Shipped' },
]
export const isSuggestionType = (v: unknown): v is SuggestionType => SUGGESTION_TYPES.some((t) => t.id === v)
export const isSuggestionStatus = (v: unknown): v is SuggestionStatus => SUGGESTION_STATUSES.some((t) => t.id === v)

export interface SuggestionView {
  id: string
  title: string
  type: SuggestionType
  typeLabel: string
  details: string
  status: SuggestionStatus
  statusLabel: string
  authorName: string
  authorAreaName: string
  createdAt: number
  createdLabel: string
  votes: number
  votedByMe: boolean
  mine: boolean
}

export interface SuggestionsPayload {
  suggestions: SuggestionView[]
  serverTime: number
  signedIn: boolean
}

export const SUGGESTION_TRADE_ONLY = 'Evenzo is trade-only — describe what you want to trade or see, with no money involved.'
export const SUGGESTION_MONEY = /\b(sell|selling|sold|buy|buying|bought|cash|venmo|zelle|paypal|cashapp|for sale)\b/i

export function etLabel(ms: number) {
  const s = new Date(ms).toLocaleString('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
  return s + ' ET'
}
