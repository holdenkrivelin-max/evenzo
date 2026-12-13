import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { canonicalBrand } from './brand-directory'
import {
  CATEGORIES,
  normalizeCondition,
  conditionSafetyProblem,
  classifyItem,
  getMicro,
  getCategory,
  getNeighborhood,
  getBorough,
  guidelineFor,
  expiryProblem,
  isExpired,
  isCategoryId,
  isTradingPlaces,
  placesMoneyProblem,
  PLACES_LEGAL_ERROR,
  isNeighborhoodId,
  isTraderKind,
  accountTypeOf,
  mapsSearchUrl,
  milesBetween,
  type CategoryId,
  type Condition,
  type MicroId,
  type NeighborhoodId,
  type TraderKind,
} from './catalog'
import type {
  PlatformCounts,
  CategoryStat,
  FeedEvent,
  FeedParty,
  FloorPayload,
  ItemTag,
  MicroStat,
  NeighborhoodMover,
  OfferAction,
  OfferView,
  TraderSummary,
  WantView,
  ClearOutView,
  LotView,
  DropView,
  DropEntryView,
  DropLinkView,
  DropEdgeView,
  DropRecordView,
  TradeHistoryEntry,
  TradeBands,
  ChoiceBands,
  ChoiceRow,
  ChoiceRows,
  DropLinkStats,
  TimingSample,
  StampType,
  ConsistencyTier,
  ProfileView,
  TradeStampView,
  StampHandoff,
  HandoffView,
  SafeHandoffCounts,
  ConsistencyView,
  BandRows,
  ValueBaselines,
  VoteTally,
  TradeUpRead,
  QueueTicket,
  QueueTicketView,
  QueueLineView,
  QueueView,
  FoundingStats,
  SpotlightTrade,
} from './types'
import { SLOT_MINUTES, advanceQueues, isActiveTicket, lineOf, nextCode, queueKey, waitMinutes } from './queue'
import { bandOf, gapPctOf, platformCounts, tradeUpPaths } from './traderead'
import * as db from './db'
import { descriptionProblem } from './item-description'
import { LEGAL_ERROR } from './legal-guidelines'
import { areaNameOf, getSafeSpot, suggestSafeSpots, validateCustomSpot, SAFE_SPOT_TYPE_LABEL, SAFE_SPOT_WHY, SAFE_SPOTS } from './safe-spots'
import {
  SUGGESTION_MONEY, SUGGESTION_TRADE_ONLY, SUGGESTION_TYPES, SUGGESTION_STATUSES, etLabel, isSuggestionStatus, isSuggestionType,
  type PulseEvent, type PulseParty, type PulsePayload, type SuggestionStatus, type SuggestionType, type SuggestionView, type SuggestionsPayload,
} from './pulse'
import { LISTING_PHOTO_MESSAGE, similarity, MATCH_THRESHOLD, type Fingerprint, type PhotoPurpose } from './photos'

const ONLINE_WINDOW_MS = 45_000
const DAY_MS = 86_400_000
const WEEK_MS = 7 * DAY_MS
const MONTH_MS = 30 * DAY_MS
const MIN_RESOLVED_FOR_LIKELIHOOD = 3
const FEED_LIMIT = 100

export interface Trader {
  id: string
  name: string
  kind: TraderKind
  /** Optional, only for Business / Showroom accounts. Stored inside the same JSON trader record, so no DB migration is needed. */
  businessName?: string | null
  businessFocus?: string | null
  neighborhood: NeighborhoodId
  tag: string
  joinedAt: number
  lastSeen: number
  completedTrades?: number
  avatarPhotoId?: string | null
  verified?: { at: number; credentialId: string; publicKey: string; counter: number; transports?: string[]; selfieId: string } | null
  challenge?: { value: string; at: number } | null
  /** THE FIRST 50: permanent Founding Trader stamp #1..#50 (issued once, in verification order, never re-issued). */
  foundingNumber?: number | null
  foundingIssuedAt?: number | null
}

interface PhotoMeta {
  id: string
  ownerId: string
  purpose: PhotoPurpose
  fp: Fingerprint
  at: number
  used: boolean
}

export interface SwapSide { photoId: string; score: number; at: number; confirmed: boolean; confirmedAt?: number }

export interface Item {
  /** Digital Product Tag seal: hash of the listed identity (title, category, micro, brand, sealed photo). Checked at every trade step. */
  tagSeal?: string
  id: string
  ownerId: string
  title: string
  category: CategoryId
  micro: MicroId
  condition: Condition
  valueRef: number
  acquiredFrom: string
  store: string
  story: string
  brand?: string
  size?: string
  weight?: string
  fitNotes?: string
  model?: string
  year?: string
  itemType?: string
  guidelineConfirmed?: boolean
  guidelineSummary?: string
  expiresOn?: string
  /** Trading Places only (stored in the item JSON, no migration). */
  placesLegalAccepted?: boolean
  /** Legal & Trade Guidelines acknowledgement (stored in item JSON, no migration). */
  legalGuidelinesAccepted?: boolean
  stayWindow?: string
  swapDetails?: string
  tradeHistory?: TradeHistoryEntry[]
  heldDropId?: string
  createdAt: number
  status: 'available' | 'traded'
  photoId?: string
  photoAt?: number
  clearOutId?: string
}

export interface Handoff {
  spotId?: string
  /** Empty until a spot is chosen (a safety alert can be raised before that). */
  spotName: string
  custom: boolean
  spotBy: string
  spotAt: number
  meetAt?: string | null
  checkIns: Record<string, number>
  paused: boolean
  pausedBy?: string
  events: { id: string; by: string; at: number; kind: 'alert' | 'resume'; note: string }[]
  safetyStatus?: 'confirmed_safe' | 'completed_unconfirmed'
}

export interface Offer {
  id: string
  fromId: string
  toId: string
  fromItemId: string
  toItemId: string
  meetAt: string
  turn: string
  status: 'open' | 'accepted' | 'declined'
  closedBySystem: boolean
  lastAction: OfferAction
  lastActorId: string
  createdAt: number
  updatedAt: number
  acceptedAt: number | null
  /** When the other trader first responded (accept, counter or decline). */
  answeredAt?: number | null
  completedAt?: number | null
  swap?: Record<string, SwapSide>
  /** Safe Trade Spot, check-ins and safety log — stored inside the offer JSON (no schema change). */
  handoff?: Handoff
  /** Legacy: 'stoop' (unattended Stoop Drop) is retired — old JSON is normalized to an in-person 'meet' handoff on load. */
  mode?: 'meet' | 'stoop'
  stoopBy?: string
  stoopAt?: number
  stoopWindowEnd?: number
  stoopReopenedAt?: number | null
  history: { by: string; action: OfferAction; at: number; meetAt?: string; itemId?: string }[]
  messages?: { id: string; by: string; text: string; at: number }[]
}

interface FloorState {
  traders: Map<string, Trader>
  sessions: Map<string, string>
  items: Map<string, Item>
  offers: Map<string, Offer>
  photos: Map<string, PhotoMeta>
  feed: FeedEvent[]
  wants: Map<string, Want>
  clearouts: Map<string, ClearOut>
  lots: Map<string, Lot>
  drops: Map<string, Drop>
  stamps: Map<string, TradeStamp>
  votes: Map<string, TradeVote>
  queue: Map<string, QueueTicket>
  /** Trader Suggestions & Same-Day Updates (stored in the existing JSON state — no schema change). */
  suggestions: Map<string, Suggestion>
  meta: { stampSeq: number; stampsBackfilled: boolean; foundingSeq?: number; foundingBackfilled?: boolean }
}

export interface Suggestion {
  id: string
  traderId: string
  title: string
  type: SuggestionType
  details: string
  status: SuggestionStatus
  createdAt: number
  statusAt: number
  /** Trader ids that upvoted — one vote per trader, ever. */
  voters: string[]
}

export type VoteChoice = 'would_trade' | 'stretch'
export interface TradeVote { id: string; pairKey: string; traderId: string; vote: VoteChoice; at: number }

const globalForFloor = globalThis as unknown as { __evenzoFloor?: FloorState }
const state: FloorState = (globalForFloor.__evenzoFloor ??= {
  traders: new Map(),
  sessions: new Map(),
  items: new Map(),
  offers: new Map(),
  photos: new Map(),
  feed: [],
  wants: new Map(),
  clearouts: new Map(),
  lots: new Map(),
  drops: new Map(),
  stamps: new Map(),
  votes: new Map(),
  queue: new Map(),
  suggestions: new Map(),
  meta: { stampSeq: 0, stampsBackfilled: false },
})
state.votes ??= new Map()
state.queue ??= new Map()
state.suggestions ??= new Map()
state.drops ??= new Map()
state.stamps ??= new Map()
state.meta ??= { stampSeq: 0, stampsBackfilled: false }

// ---------- The Wanted Board ----------
interface WantMatch { itemId: string; at: number; offered: boolean; lookUntil?: number | null }
interface Want {
  id: string
  traderId: string
  title: string
  category: CategoryId
  micro: MicroId
  neighborhood: NeighborhoodId
  createdAt: number
  status: 'open' | 'closed'
  firstLookUntil: number | null
  matches: WantMatch[]
}
const FIRST_LOOK_MS = 10 * 60_000
const WANT_STOP = new Set(['the', 'and', 'for', 'with', 'any', 'looking', 'want', 'wanted', 'need', 'set', 'pair', 'some', 'old'])
const wantWords = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !WANT_STOP.has(w))
  .map((w) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w))

/** Beck's match: same micro category and a shared word, or the wanted words all appear in the item title. */
function wantMatchesItem(w: Want, item: Item) {
  const ww = wantWords(w.title)
  const iw = new Set(wantWords(`${item.title} ${getMicro(item.micro)?.name ?? ''}`))
  const shared = ww.filter((x) => iw.has(x)).length
  if (ww.length && shared === ww.length) return true
  return w.micro === item.micro && (ww.length === 0 || shared > 0)
}

function heldForFirstLook(item: Item, viewerId: string | null, now: number) {
  let held = false
  for (const w of state.wants.values()) {
    if (w.status !== 'open') continue
    const m = w.matches.find((x) => x.itemId === item.id)
    if (!m || m.offered || !m.lookUntil || m.lookUntil <= now) continue
    if (w.traderId === viewerId) return false
    held = true
  }
  return held
}

function matchNewItemToWants(item: Item) {
  const now = Date.now()
  let matched = false
  for (const w of [...state.wants.values()].sort((a, b) => a.createdAt - b.createdAt)) {
    if (w.status !== 'open' || w.traderId === item.ownerId) continue
    if (!wantMatchesItem(w, item)) continue
    w.matches.push({ itemId: item.id, at: now, offered: false, lookUntil: now + FIRST_LOOK_MS })
    matched = true
  }
  return matched
}

export function addWant(traderId: string, input: Record<string, unknown>) {
  const me = requireVerified(state.traders.get(traderId))
  const title = cleanText(input.title, 'What you are looking for', 60, true)
  if (input.category !== undefined && input.category !== '' && !isCategoryId(input.category)) throw new FloorError('Unknown category')
  const placement = classifyItem(title, me.kind, typeof input.category === 'string' ? input.category : undefined)
  const micro = typeof input.micro === 'string' && getMicro(input.micro) ? (input.micro as MicroId) : placement.micro
  const category = getMicro(micro)!.category
  const neighborhood = isNeighborhoodId(input.neighborhood) ? input.neighborhood : me.neighborhood
  const open = [...state.wants.values()].filter((w) => w.traderId === traderId && w.status === 'open')
  if (open.length >= 20) throw new FloorError('You can have up to 20 open wants')
  if (open.some((w) => w.title.toLowerCase() === title.toLowerCase())) throw new FloorError('You already have that want on the board', 409)
  const now = Date.now()
  const want: Want = { id: randomUUID(), traderId, title, category, micro, neighborhood, createdAt: now, status: 'open', firstLookUntil: null, matches: [] }
  // Items already on the floor that match show on the want right away (no first-look hold for older listings).
  for (const item of state.items.values()) {
    if (item.status === 'available' && item.ownerId !== traderId && wantMatchesItem(want, item)) want.matches.push({ itemId: item.id, at: now, offered: false })
  }
  state.wants.set(want.id, want)
  save()
  return { id: want.id, category, micro, matches: want.matches.length }
}

export function closeWant(traderId: string, wantId: string) {
  requireVerified(state.traders.get(traderId))
  const w = state.wants.get(wantId)
  if (!w || w.traderId !== traderId) throw new FloorError('Want not found', 404)
  w.status = 'closed'
  w.firstLookUntil = null
  save()
}

// ---------- Before You Toss It ----------
function tossedRead(traderId: string | null, title: string, valueRef: number | null = null) {
  const now = Date.now()
  const me = traderId ? state.traders.get(traderId) ?? null : null
  const placement = classifyItem(title, me?.kind)
  const floor = getFloor(traderId)
  const micro = floor.stats.micros.find((m) => m.micro === placement.micro)!
  const cat = floor.stats.categories.find((c) => c.category === placement.category)!
  // Trade likelihood from real resolved offers on this micro category (falls back to the category).
  const resolvedMicro = [...state.offers.values()].filter((o) => {
    const it = state.items.get(o.toItemId)
    return it && it.micro === placement.micro && o.status !== 'open' && !o.closedBySystem && now - o.updatedAt <= MONTH_MS
  })
  const accMicro = resolvedMicro.filter((o) => o.status === 'accepted').length
  const likelihood =
    resolvedMicro.length >= MIN_RESOLVED_FOR_LIKELIHOOD
      ? { value: Math.round((accMicro / resolvedMicro.length) * 100), basis: `${accMicro} of ${resolvedMicro.length} offers on ${getMicro(placement.micro)?.name} were accepted`, scope: 'micro' as const }
      : cat.likelihood !== null
        ? { value: cat.likelihood, basis: `${cat.resolvedOffers} resolved offers in ${getCategory(placement.category)?.name}`, scope: 'category' as const }
        : null
  // Who near you is looking for one — open wants that match this item.
  const probe = { title, micro: placement.micro } as unknown as Item
  const looking = [...state.wants.values()]
    .filter((w) => w.status === 'open' && w.traderId !== traderId && wantMatchesItem(w, probe))
    .map((w) => {
      const t = state.traders.get(w.traderId)!
      return {
        wantId: w.id,
        title: w.title,
        trader: summarize(t, now),
        neighborhood: w.neighborhood,
        distanceMi: me ? Math.round(milesBetween(me.neighborhood, w.neighborhood) * 10) / 10 : 0,
      }
    })
    .sort((a, b) => a.distanceMi - b.distanceMi)
  // Similar pieces traded this week in your area (your neighborhood first, then the floor).
  const similar: { title: string; neighborhood: NeighborhoodId; valueRef: number; completedAt: number; sameArea: boolean; micro: MicroId }[] = []
  for (const o of state.offers.values()) {
    if (o.status !== 'accepted' || !o.completedAt || now - o.completedAt > WEEK_MS) continue
    for (const id of [o.fromItemId, o.toItemId]) {
      const it = state.items.get(id)
      if (!it || (it.micro !== placement.micro && it.category !== placement.category)) continue
      const owner = state.traders.get(it.ownerId)
      if (!owner) continue
      similar.push({ title: it.title, neighborhood: owner.neighborhood, valueRef: it.valueRef, completedAt: o.completedAt, sameArea: !!me && owner.neighborhood === me.neighborhood, micro: it.micro })
    }
  }
  similar.sort((a, b) => Number(b.micro === placement.micro) - Number(a.micro === placement.micro) || Number(b.sameArea) - Number(a.sameArea) || b.completedAt - a.completedAt)
  return {
    title,
    category: placement.category,
    micro: placement.micro,
    matched: placement.matched,
    likelihood,
    microListed: micro.listed,
    looking,
    similar: similar.slice(0, 6),
    suggestedValueRef: cat.weekAvgValue,
    guideline: (() => {
      const g = guidelineFor(placement.category, placement.micro, title)
      return g ? { ...g, categoryName: getCategory(placement.category)?.name ?? '' } : null
    })(),
    tradeUp: ((): TradeUpRead | null => {
      const ref = valueRef ?? cat.weekAvgValue
      if (!ref || ref < 1) return null
      return tradeUpPaths({ yourRef: ref, yourTitle: title, pool: [...floor.directory, ...expertDropTags(traderId)], bands: floor.valueRead.bands })
    })(),
    tradeUpBasis: valueRef ? 'your value ref' : cat.weekAvgValue ? 'the ' + (getCategory(placement.category)?.name ?? 'category') + ' floor average this week' : null,
  }
}

export function tossRead(traderId: string, input: Record<string, unknown>) {
  const me = requireVerified(state.traders.get(traderId))
  void me
  const ph = typeof input.photoId === 'string' ? state.photos.get(input.photoId) : undefined
  if (!ph || ph.ownerId !== traderId || ph.purpose !== 'toss' || ph.used) throw new FloorError(LISTING_PHOTO_MESSAGE)
  const title = cleanText(input.title, 'What is it', 60, true)
  const ref = Number(input.valueRef)
  const valueRef = input.valueRef !== undefined && input.valueRef !== '' && Number.isInteger(ref) && ref >= 1 && ref <= 100_000 ? ref : null
  return { ...tossedRead(traderId, title, valueRef), photoId: ph.id }
}

// ---------- Clear-Out Mode ----------
interface ClearOut {
  id: string
  ownerId: string
  title: string
  note: string
  deadline: string | null
  createdAt: number
  status: 'open' | 'complete'
  completedAt: number | null
}
interface LotSide { photoId: string; at: number; confirmed: boolean; confirmedAt?: number }
interface Lot {
  id: string
  clearOutId: string
  takerId: string
  ownerId: string
  pieceIds: string[]
  takerItemIds: string[]
  meetAt: string
  status: 'open' | 'accepted' | 'declined'
  createdAt: number
  updatedAt: number
  acceptedAt: number | null
  completedAt: number | null
  swap: { owner?: LotSide; taker?: LotSide }
}

function parseDeadline(v: unknown) {
  if (v === undefined || v === null || v === '') return null
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) throw new FloorError('Deadline must be a date')
  // end of that day in New York (approx: 23:59 ET = 03:59/04:59 UTC next day; use 04:59 UTC)
  const end = new Date(`${v}T23:59:00-05:00`).getTime()
  if (Number.isNaN(end)) throw new FloorError('Deadline must be a date')
  if (end < Date.now()) throw new FloorError('The deadline has to be today or later')
  if (end > Date.now() + 120 * DAY_MS) throw new FloorError('The deadline has to be within 120 days')
  return new Date(end).toISOString()
}

export function addClearOut(traderId: string, input: Record<string, unknown>) {
  const me = requireVerified(state.traders.get(traderId))
  const title = cleanText(input.title, 'Clear-out name', 60, true)
  const c: ClearOut = {
    id: randomUUID(),
    ownerId: traderId,
    title,
    note: cleanText(input.note, 'Note', 200),
    deadline: parseDeadline(input.deadline),
    createdAt: Date.now(),
    status: 'open',
    completedAt: null,
  }
  state.clearouts.set(c.id, c)
  save()
  pushFeed({ kind: 'listed', actor: party(me), item: { title: `Clear-out: ${c.title}`, category: 'other' } })
  return { id: c.id }
}

function ownClearOut(traderId: string, id: unknown) {
  const c = typeof id === 'string' ? state.clearouts.get(id) : undefined
  if (!c || c.ownerId !== traderId) throw new FloorError('Clear-out not found', 404)
  if (c.status !== 'open') throw new FloorError('This clear-out is already complete', 409)
  return c
}

/** Add one piece under the clear-out: same rules as any listing (fresh in-app photo, Beck places it). */
export function addClearOutPiece(traderId: string, clearOutId: string, input: Record<string, unknown>) {
  const c = ownClearOut(traderId, clearOutId)
  const placed = addItem(traderId, { condition: 'Lightly Used', ...input })
  const item = state.items.get(placed.id)!
  item.clearOutId = c.id
  save()
  return placed
}

/** Pieces in an open accepted lot are held for that lot. */
function inOpenLot(itemId: string) {
  for (const l of state.lots.values()) {
    if ((l.status === 'open' || (l.status === 'accepted' && !l.completedAt)) && (l.pieceIds.includes(itemId) || l.takerItemIds.includes(itemId))) return l
  }
  return null
}

function closeClearOutIfDone(clearOutId: string | undefined) {
  if (!clearOutId) return
  const c = state.clearouts.get(clearOutId)
  if (!c || c.status !== 'open') return
  const pieces = [...state.items.values()].filter((i) => i.clearOutId === c.id)
  if (pieces.length && pieces.every((i) => i.status === 'traded')) {
    c.status = 'complete'
    c.completedAt = Date.now()
    const owner = state.traders.get(c.ownerId)
    if (owner) pushFeed({ kind: 'completed', actor: party(owner), item: { title: `Clear-out complete: ${c.title} (${pieces.length} pieces)`, category: 'other' } })
  }
}

/** Beck balances the lot: the taker's available pieces, closest value refs first, until they cover the lot's total. */
function balanceLot(takerId: string, pieces: Item[], chosen?: unknown) {
  const mine = [...state.items.values()].filter((i) => i.ownerId === takerId && i.status === 'available' && !i.heldDropId && !inOpenLot(i.id))
  if (Array.isArray(chosen) && chosen.length) {
    const ids = chosen.filter((x): x is string => typeof x === 'string')
    const picked = ids.map((id) => mine.find((i) => i.id === id))
    if (picked.some((x) => !x)) throw new FloorError('Pick from your available items')
    return picked as Item[]
  }
  const target = pieces.reduce((s, p) => s + p.valueRef, 0)
  const sorted = [...mine].sort((a, b) => b.valueRef - a.valueRef)
  const out: Item[] = []
  let sum = 0
  for (const i of sorted) {
    if (sum >= target) break
    out.push(i)
    sum += i.valueRef
  }
  return out
}

function lotPieces(c: ClearOut) {
  return [...state.items.values()].filter((i) => i.clearOutId === c.id && i.status === 'available' && !i.heldDropId && !inOpenLot(i.id))
}

export function previewLot(traderId: string, clearOutId: string) {
  const me = requireVerified(state.traders.get(traderId))
  void me
  const c = state.clearouts.get(clearOutId)
  if (!c || c.status !== 'open') throw new FloorError('Clear-out not found', 404)
  if (c.ownerId === traderId) throw new FloorError('This is your own clear-out')
  const pieces = lotPieces(c)
  const offer = balanceLot(traderId, pieces)
  const lotValue = pieces.reduce((s, p) => s + p.valueRef, 0)
  const offerValue = offer.reduce((s, p) => s + p.valueRef, 0)
  return {
    pieces: pieces.map((p) => ({ id: p.id, title: p.title, valueRef: p.valueRef })),
    offer: offer.map((p) => ({ id: p.id, title: p.title, valueRef: p.valueRef })),
    lotValue,
    offerValue,
    balance: lotValue ? Math.round((offerValue / lotValue) * 100) : null,
    myAvailable: [...state.items.values()].filter((i) => i.ownerId === traderId && i.status === 'available' && !inOpenLot(i.id)).map((p) => ({ id: p.id, title: p.title, valueRef: p.valueRef })),
  }
}

export function createLot(traderId: string, clearOutId: string, input: Record<string, unknown>) {
  requireVerified(state.traders.get(traderId))
  const c = state.clearouts.get(clearOutId)
  if (!c || c.status !== 'open') throw new FloorError('Clear-out not found', 404)
  if (c.ownerId === traderId) throw new FloorError('You cannot take your own clear-out')
  const owner = state.traders.get(c.ownerId)!
  if (!owner.verified) throw new FloorError('That trader has not verified their Tag yet', 409)
  const pieces = lotPieces(c)
  if (!pieces.length) throw new FloorError('No pieces are left to take in this clear-out', 409)
  if ([...state.lots.values()].some((l) => l.clearOutId === c.id && l.takerId === traderId && l.status === 'open')) throw new FloorError('You already offered to take this lot', 409)
  const offer = balanceLot(traderId, pieces, input.itemIds)
  if (!offer.length) throw new FloorError('Put an item up with the Plus first — that is what you trade with')
  const now = Date.now()
  const lot: Lot = {
    id: randomUUID(),
    clearOutId: c.id,
    takerId: traderId,
    ownerId: c.ownerId,
    pieceIds: pieces.map((p) => p.id),
    takerItemIds: offer.map((p) => p.id),
    meetAt: proposeMeetAt(now),
    status: 'open',
    createdAt: now,
    updatedAt: now,
    acceptedAt: null,
    completedAt: null,
    swap: {},
  }
  state.lots.set(lot.id, lot)
  save()
  pushFeed({ kind: 'offered', actor: party(state.traders.get(traderId)!), counterpart: party(owner), item: { title: `${offer.length} pieces`, category: 'other' }, otherItem: { title: `the whole lot: ${c.title} (${pieces.length} pieces)`, category: 'other' } })
  return { id: lot.id }
}

export function actOnLot(traderId: string, lotId: string, input: Record<string, unknown>) {
  requireVerified(state.traders.get(traderId))
  const l = state.lots.get(lotId)
  if (!l || (l.takerId !== traderId && l.ownerId !== traderId)) throw new FloorError('Lot offer not found', 404)
  const now = Date.now()
  const action = input.action
  const c = state.clearouts.get(l.clearOutId)!
  if (action === 'decline') {
    if (l.status !== 'open') throw new FloorError('This lot offer is already closed', 409)
    l.status = 'declined'
  } else if (action === 'accept') {
    if (l.status !== 'open') throw new FloorError('This lot offer is already closed', 409)
    if (traderId !== l.ownerId) throw new FloorError('Only the clear-out poster answers a lot offer', 403)
    const pieces = l.pieceIds.map((id) => state.items.get(id)!)
    const mine = l.takerItemIds.map((id) => state.items.get(id)!)
    if ([...pieces, ...mine].some((i) => !i || i.status !== 'available')) throw new FloorError('Some pieces in this lot have already traded', 409)
    l.status = 'accepted'
    l.acceptedAt = now
    for (const i of [...pieces, ...mine]) i.status = 'traded'
    // close competing offers on these items
    const ids = new Set([...l.pieceIds, ...l.takerItemIds])
    for (const o of state.offers.values()) {
      if (o.status === 'open' && (ids.has(o.fromItemId) || ids.has(o.toItemId))) {
        o.status = 'declined'
        o.closedBySystem = true
        o.lastAction = 'declined'
        o.updatedAt = now
      }
    }
    for (const other of state.lots.values()) {
      if (other.id !== l.id && other.status === 'open' && [...other.pieceIds, ...other.takerItemIds].some((id) => ids.has(id))) {
        other.status = 'declined'
        other.updatedAt = now
      }
    }
    pushFeed({ kind: 'accepted', actor: party(state.traders.get(l.takerId)!), counterpart: party(state.traders.get(l.ownerId)!), item: { title: `${mine.length} pieces`, category: 'other' }, otherItem: { title: `the whole lot: ${c.title}`, category: 'other' }, meetAt: l.meetAt })
  } else if (action === 'lot_photo' || action === 'lot_confirm' || action === 'lot_cancel') {
    if (l.status !== 'accepted' || l.completedAt) throw new FloorError('This lot is not waiting on a swap', 409)
    const mySide = traderId === l.ownerId ? 'owner' : 'taker'
    if (action === 'lot_cancel') {
      l.status = 'declined'
      for (const id of [...l.pieceIds, ...l.takerItemIds]) { const it = state.items.get(id); if (it) it.status = 'available' }
    } else if (action === 'lot_photo') {
      const ph = takeFreshPhoto(traderId, input.photoId, 'swap')
      l.swap[mySide] = { photoId: ph.id, at: now, confirmed: false }
    } else {
      const otherSide = mySide === 'owner' ? 'taker' : 'owner'
      const side = l.swap[otherSide]
      if (!side) throw new FloorError('Waiting on their fresh handoff photo of the lot')
      side.confirmed = true
      side.confirmedAt = now
    }
    if (l.status === 'accepted' && l.swap.owner?.confirmed && l.swap.taker?.confirmed) {
      l.completedAt = now
      pushFeed({ kind: 'completed', actor: party(state.traders.get(l.takerId)!), counterpart: party(state.traders.get(l.ownerId)!), item: { title: `${l.takerItemIds.length} pieces`, category: 'other' }, otherItem: { title: `the whole lot: ${c.title} (${l.pieceIds.length} pieces)`, category: 'other' } })
      stampLot(l, now)
      closeClearOutIfDone(c.id)
    }
  } else {
    throw new FloorError('Unknown action')
  }
  l.updatedAt = now
  save()
}


// ---------- Trade Stamps, First Trade Deal & Consistency ----------
// Every completed trade is stamped (one stamp per trader per trade, sharing the trade's official EVZ number). Consistency
// and perks are computed strictly from these real stamps — nothing is seeded or estimated.
export interface TradeStamp {
  id: string
  code: string
  refId: string
  traderId: string
  counterpartId: string
  counterpartName: string
  type: StampType
  gave: string[]
  got: string[]
  neighborhood: string
  stampedAt: number
  /** Exact elapsed ms from the offer / drop start to the completed swap or handoff. */
  durationMs?: number | null
  /** Permanent Safe Trade Spot handoff record (shared by both traders' stamps). */
  handoff?: {
    spotId?: string
    spotName: string
    custom: boolean
    checkIns: { traderId: string; name: string; at: number }[]
    safetyStatus: 'confirmed_safe' | 'completed_unconfirmed'
    alertsLogged: number
  }
}
const gStamp = globalThis as unknown as { __evzStampIdx?: Map<string, TradeStamp[]>; __evzCCache?: Map<string, Consistency> }
const stampsByTrader = (gStamp.__evzStampIdx ??= new Map<string, TradeStamp[]>())
function rebuildStampIndex() {
  stampsByTrader.clear()
  for (const st of [...state.stamps.values()].sort((a, b) => a.stampedAt - b.stampedAt || a.code.localeCompare(b.code))) {
    const arr = stampsByTrader.get(st.traderId) ?? []
    arr.push(st)
    stampsByTrader.set(st.traderId, arr)
  }
  consistencyCache.clear()
}
interface StampSide { traderId: string; counterpartId: string; gave: string[]; got: string[] }
function stampTrade(refId: string, at: number, startAt: number, type: StampType, neighborhood: string, sides: StampSide[], handoff?: TradeStamp['handoff']) {
  const fresh = sides.filter((sd) => !state.stamps.has(stampId(refId, sd.traderId)))
  if (!fresh.length) return
  const code = 'EVZ-' + String(++state.meta.stampSeq).padStart(4, '0')
  for (const sd of fresh) {
    const st: TradeStamp = {
      id: stampId(refId, sd.traderId),
      code,
      refId,
      traderId: sd.traderId,
      counterpartId: sd.counterpartId,
      counterpartName: state.traders.get(sd.counterpartId)?.name ?? 'A trader',
      type,
      gave: sd.gave,
      got: sd.got,
      neighborhood,
      stampedAt: at,
      durationMs: Number.isFinite(startAt) && at >= startAt ? Math.round(at - startAt) : null,
      ...(handoff ? { handoff } : {}),
    }
    state.stamps.set(st.id, st)
    const arr = stampsByTrader.get(sd.traderId) ?? []
    arr.push(st)
    arr.sort((a, b) => a.stampedAt - b.stampedAt)
    stampsByTrader.set(sd.traderId, arr)
  }
  consistencyCache.clear()
}
const stampId = (refId: string, traderId: string) => 'stp_' + refId + '_' + traderId.slice(0, 8)

function offerType(o: Offer, fi: Item | undefined, ti: Item | undefined): StampType {
  if (fi?.clearOutId || ti?.clearOutId) return 'Clear-Out'
  return 'Floor Swap'
}
function stampOffer(o: Offer, at: number) {
  const fi = state.items.get(o.fromItemId)
  const ti = state.items.get(o.toItemId)
  if (!fi || !ti || !state.traders.has(o.fromId) || !state.traders.has(o.toId)) return
  const hood = state.traders.get(o.toId)!.neighborhood
  const h = o.handoff
  const handoff: TradeStamp['handoff'] = h && h.spotName && h.safetyStatus
    ? {
        spotId: h.spotId,
        spotName: h.spotName,
        custom: h.custom,
        checkIns: Object.entries(h.checkIns).map(([traderId, t]) => ({ traderId, name: state.traders.get(traderId)?.name ?? 'A trader', at: t })).sort((x, y) => x.at - y.at),
        safetyStatus: h.safetyStatus,
        alertsLogged: h.events.filter((e) => e.kind === 'alert').length,
      }
    : undefined
  stampTrade('o' + o.id.slice(0, 8), at, o.createdAt, offerType(o, fi, ti), hood, [
    { traderId: o.fromId, counterpartId: o.toId, gave: [fi.title], got: [ti.title] },
    { traderId: o.toId, counterpartId: o.fromId, gave: [ti.title], got: [fi.title] },
  ], handoff)
}
function stampLot(l: Lot, at: number) {
  const owner = state.traders.get(l.ownerId)
  if (!owner || !state.traders.has(l.takerId)) return
  const pieces = l.pieceIds.map((id) => state.items.get(id)?.title ?? 'A piece')
  const mine = l.takerItemIds.map((id) => state.items.get(id)?.title ?? 'A piece')
  stampTrade('l' + l.id.slice(0, 8), at, l.createdAt, 'Clear-Out', owner.neighborhood, [
    { traderId: l.ownerId, counterpartId: l.takerId, gave: pieces, got: mine },
    { traderId: l.takerId, counterpartId: l.ownerId, gave: mine, got: pieces },
  ])
}
function stampDropLink(d: Drop, traderId: string, at: number) {
  const out = d.edges.find((e) => e.fromId === traderId)
  const inn = d.edges.find((e) => e.toId === traderId)
  if (!out || !inn) return
  stampTrade('d' + d.id.slice(0, 8) + traderId.slice(0, 4), at, d.openedAt ?? d.createdAt, d.type === 'sample-sale' ? 'Sample-Sale Drop' : 'Drop', d.neighborhood, [
    { traderId, counterpartId: inn.fromId, gave: [state.items.get(out.itemId)?.title ?? 'A piece'], got: [state.items.get(inn.itemId)?.title ?? 'A piece'] },
  ])
}
/** One-time: stamp trades that completed before stamps existed, from their real completion records and times. */
function backfillStamps() {
  if (state.meta.stampsBackfilled) return
  const jobs: { at: number; run: () => void }[] = []
  for (const o of state.offers.values()) if (o.status === 'accepted' && o.completedAt) jobs.push({ at: o.completedAt, run: () => stampOffer(o, o.completedAt!) })
  for (const l of state.lots.values()) if (l.completedAt) jobs.push({ at: l.completedAt, run: () => stampLot(l, l.completedAt!) })
  for (const d of state.drops.values()) for (const l of d.links ?? []) if (l.doneAt) jobs.push({ at: l.doneAt, run: () => stampDropLink(d, l.traderId, l.doneAt!) })
  jobs.sort((a, b) => a.at - b.at).forEach((j) => j.run())
  state.meta.stampsBackfilled = true
  if (jobs.length) save()
}

const TIER_ORDER: ConsistencyTier[] = ['first-stamp', 'steady', 'regular', 'anchor']
const TIER_NAME: Record<ConsistencyTier, string> = { 'first-stamp': 'First Stamp', steady: 'Steady Trader', regular: 'Regular', anchor: 'Floor Anchor' }
const TIER_RULE: Record<ConsistencyTier, { trades: number; weeks: number; mode: 'any' | 'all'; text: string }> = {
  'first-stamp': { trades: 1, weeks: 0, mode: 'all', text: '1 stamped trade' },
  steady: { trades: 3, weeks: 2, mode: 'any', text: '3+ stamped trades or 2+ active weeks' },
  regular: { trades: 6, weeks: 3, mode: 'all', text: '6+ stamped trades across 3+ active weeks' },
  anchor: { trades: 12, weeks: 6, mode: 'all', text: '12+ stamped trades across 6+ active weeks' },
}
const TIER_PERKS: Record<ConsistencyTier, { name: string; detail: string; live: boolean }[]> = {
  'first-stamp': [
    { name: 'First Trade Deal stamp', detail: 'Permanent — your very first trade is stamped for good.', live: true },
    { name: 'Consistency tracked', detail: 'Keep trading to unlock perks.', live: true },
  ],
  steady: [
    { name: 'Priority Wanted Alerts', detail: 'Wanted Board posts that match your pieces are lifted to the top with a Priority tag.', live: true },
    { name: 'Steady badge', detail: 'Shown by your name and avatar.', live: true },
  ],
  regular: [
    { name: 'Early Drop Access', detail: 'An early entry window for Sample-Sale and scheduled Drops — rolling out.', live: false },
    { name: 'Floor Spotlight badge', detail: 'Shown on your listings.', live: true },
  ],
  anchor: [
    { name: 'VIP Drop Host Perks', detail: 'Perks when you host Drops — rolling out.', live: false },
    { name: 'Top Consistency Badge', detail: 'Shown across the Floor, Drops and Trade Messages.', live: true },
  ],
}
const NY_DATE = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' })
function nyDay(ms: number) {
  const [y, m, d] = NY_DATE.format(ms).split('-').map(Number)
  return { y, m, d, days: Math.floor(Date.UTC(y, m - 1, d) / DAY_MS) }
}
/** ISO week index (weeks since the epoch, Monday-based) of a New York calendar day. */
const weekIndexOf = (ms: number) => Math.floor((nyDay(ms).days + 3) / 7)
const monthKeyOf = (ms: number) => { const x = nyDay(ms); return x.y * 12 + x.m }

interface Consistency { total: number; weeks: number[]; months: number; tier: ConsistencyTier | null; activeWeeks: number }
const consistencyCache = (gStamp.__evzCCache ??= new Map<string, Consistency>())
function consistencyOf(traderId: string): Consistency {
  const hit = consistencyCache.get(traderId)
  if (hit) return hit
  const list = stampsByTrader.get(traderId) ?? []
  const weeks = [...new Set(list.map((x) => weekIndexOf(x.stampedAt)))].sort((a, b) => a - b)
  const months = new Set(list.map((x) => monthKeyOf(x.stampedAt))).size
  const total = list.length
  let tier: ConsistencyTier | null = null
  if (total >= 1) tier = 'first-stamp'
  if (total >= 3 || weeks.length >= 2) tier = 'steady'
  if (total >= 6 && weeks.length >= 3) tier = 'regular'
  if (total >= 12 && weeks.length >= 6) tier = 'anchor'
  const c = { total, weeks, months, tier, activeWeeks: weeks.length }
  consistencyCache.set(traderId, c)
  return c
}
function tierProgress(c: Consistency, tier: ConsistencyTier) {
  const r = TIER_RULE[tier]
  const needs = [{ label: 'Stamped trades', have: c.total, need: r.trades }]
  if (r.weeks) needs.push({ label: 'Active weeks', have: c.activeWeeks, need: r.weeks })
  const ratios = needs.map((n) => Math.min(1, n.have / n.need))
  const pct = r.mode === 'any' ? Math.max(...ratios) : ratios.reduce((a, b) => a + b, 0) / ratios.length
  return { needs, progress: Math.round(pct * 100) }
}

function consistencyView(traderId: string, now: number): ConsistencyView {
  const c = consistencyOf(traderId)
  const cur = weekIndexOf(now)
  let best = 0
  let run = 0
  for (let i = 0; i < c.weeks.length; i++) {
    run = i > 0 && c.weeks[i] === c.weeks[i - 1] + 1 ? run + 1 : 1
    best = Math.max(best, run)
  }
  let current = 0
  const lastW = c.weeks[c.weeks.length - 1]
  if (lastW !== undefined && lastW >= cur - 1) {
    current = 1
    for (let i = c.weeks.length - 1; i > 0 && c.weeks[i] === c.weeks[i - 1] + 1; i--) current++
  }
  let stalled = 0
  for (const d of state.drops.values()) {
    for (const e of d.entries) if (e.traderId === traderId && e.status === 'stalled') stalled++
    for (const r of d.record?.rolled ?? []) if (r.ownerId === traderId && /handoff did not finish/i.test(r.why)) stalled++
  }
  for (const o of state.offers.values()) if (o.stoopReopenedAt && (o.fromId === traderId || o.toId === traderId)) stalled++
  const denom = c.total + stalled
  const nextTier = TIER_ORDER[c.tier ? TIER_ORDER.indexOf(c.tier) + 1 : 0] ?? null
  const prog = nextTier ? tierProgress(c, nextTier) : null
  return {
    message: 'Reward consistency — keep using Evenzo and perks unlock automatically.',
    total: c.total,
    activeWeeks: c.activeWeeks,
    activeMonths: c.months,
    currentStreak: current,
    bestStreak: best,
    clean: { completed: c.total, stalled, ratePct: denom ? Math.round((c.total / denom) * 100) : null },
    tier: c.tier,
    tierName: c.tier ? TIER_NAME[c.tier] : null,
    ladder: TIER_ORDER.map((t) => ({ tier: t, name: TIER_NAME[t], rule: TIER_RULE[t].text, perks: TIER_PERKS[t], unlocked: !!c.tier && TIER_ORDER.indexOf(c.tier) >= TIER_ORDER.indexOf(t) })),
    next: nextTier && prog ? { tier: nextTier, name: TIER_NAME[nextTier], rule: TIER_RULE[nextTier].text, progress: prog.progress, needs: prog.needs, mode: TIER_RULE[nextTier].mode, perks: TIER_PERKS[nextTier].map((p) => p.name) } : null,
  }
}

function stampHandoffView(x: TradeStamp, viewerId: string): StampHandoff | null {
  const h = x.handoff
  if (!h) return null
  const spot = getSafeSpot(h.spotId)
  return {
    spotName: h.spotName,
    typeLabel: spot ? SAFE_SPOT_TYPE_LABEL[spot.type] : null,
    address: spot?.address ?? null,
    areaName: spot ? areaNameOf(spot.area) : null,
    custom: h.custom,
    checkIns: h.checkIns.map((c) => ({ name: c.name, byMe: c.traderId === viewerId, at: c.at })),
    safetyStatus: h.safetyStatus,
    alertsLogged: h.alertsLogged,
  }
}

function profileView(viewer: Trader, now: number, sum: (t: Trader) => TraderSummary): ProfileView {
  const list = stampsByTrader.get(viewer.id) ?? []
  const stamps: TradeStampView[] = [...list].reverse().map((x) => {
    const other = state.traders.get(x.counterpartId)
    return {
      id: x.id,
      code: x.code,
      type: x.type,
      stampedAt: x.stampedAt,
      durationMs: x.durationMs ?? null,
      gave: x.gave,
      got: x.got,
      neighborhood: x.neighborhood,
      counterpart: other ? sum(other) : null,
      counterpartName: x.counterpartName,
      first: list[0]?.id === x.id,
      handoff: stampHandoffView(x, viewer.id),
    }
  })
  return { stamps, consistency: consistencyView(viewer.id, now) }
}

export function setAvatar(traderId: string, input: Record<string, unknown>) {
  const t = state.traders.get(traderId)
  if (!t) throw new FloorError('Join the floor first', 401)
  if (input.useDigitalId === true) {
    if (!t.verified) throw new FloorError('Verify your Digital ID Tag first', 409)
    t.avatarPhotoId = null
  } else {
    const ph = takeFreshPhoto(traderId, input.photoId, 'avatar')
    t.avatarPhotoId = ph.id
  }
  save()
}

// ---------- persistence: one JSON snapshot in Postgres, loaded once, saved shortly after every change ----------
const persistG = globalThis as unknown as { __evzLoaded?: Promise<void>; __evzSaveTimer?: ReturnType<typeof setTimeout> | null }
function serialize() {
  return {
    v: 1,
    traders: [...state.traders.values()],
    sessions: [...state.sessions.entries()],
    items: [...state.items.values()],
    offers: [...state.offers.values()],
    photos: [...state.photos.values()],
    feed: state.feed,
    wants: [...state.wants.values()],
    clearouts: [...state.clearouts.values()],
    lots: [...state.lots.values()],
    drops: [...state.drops.values()],
    stamps: [...state.stamps.values()],
    votes: [...state.votes.values()],
    queue: [...state.queue.values()],
    suggestions: [...state.suggestions.values()],
    meta: state.meta,
  }
}
export function ready() {
  persistG.__evzLoaded ??= (async () => {
    const data = (await db.loadState()) as ReturnType<typeof serialize> | null
    if (!data) return
    state.traders = new Map(data.traders.map((t) => [t.id, { ...t, lastSeen: 0 }]))
    state.sessions = new Map(data.sessions)
    state.items = new Map(data.items.map((i) => [i.id, i]))
    state.offers = new Map(data.offers.map((o) => [o.id, o]))
    retireStoopDrops(false)
    state.photos = new Map((data.photos ?? []).map((ph) => [ph.id, ph]))
    state.wants = new Map((data.wants ?? []).map((w) => [w.id, w]))
    state.wants ??= new Map()
    state.clearouts = new Map((data.clearouts ?? []).map((c) => [c.id, c]))
    state.lots = new Map((data.lots ?? []).map((l) => [l.id, l]))
    state.drops = new Map(((data as { drops?: Drop[] }).drops ?? []).map((d) => [d.id, d]))
    state.feed = data.feed ?? []
    const ext = data as { stamps?: TradeStamp[]; meta?: FloorState['meta'] }
    // Legacy 'Stoop Drop' stamps render as the universal in-person Safe Trade Spot swap.
    state.stamps = new Map((ext.stamps ?? []).map((t) => [t.id, (t.type as string) === 'Stoop Drop' ? { ...t, type: 'Floor Swap' as const } : t]))
    state.votes = new Map(((data as { votes?: TradeVote[] }).votes ?? []).map((v) => [v.pairKey + '#' + v.traderId, v]))
    state.queue = new Map(((data as { queue?: QueueTicket[] }).queue ?? []).map((t) => [t.id, t]))
    state.suggestions = new Map(((data as { suggestions?: Suggestion[] }).suggestions ?? []).map((x) => [x.id, x]))
    state.meta = ext.meta ?? { stampSeq: 0, stampsBackfilled: false }
    rebuildStampIndex()
    backfillStamps()
    backfillFounding()
    // One-time cleanup of the Dec 12 verification-walk test account "ColetteTwo" (owner-approved).
    // Runs only if it is still the ONLY trader and the floor has no listings, offers or stamps.
    const only = [...state.traders.values()]
    if (
      only.length === 1 &&
      only[0].id === '54f0c5e5-9ec3-4a52-a915-db2e5288a234' &&
      only[0].name === 'ColetteTwo' &&
      only[0].tag === 'EVZ-6DE1-5CA7' &&
      state.items.size === 0 &&
      state.offers.size === 0 &&
      state.stamps.size === 0
    ) {
      state.traders.clear()
      state.sessions.clear()
      state.feed = state.feed.filter((e) => e.actor?.id !== only[0].id && e.counterpart?.id !== only[0].id)
      if (db.hasDb()) await db.saveState(serialize())
      console.log('[evenzo] cleared test account ColetteTwo')
    }
  })().catch((e) => {
    persistG.__evzLoaded = undefined
    throw e
  })
  return persistG.__evzLoaded
}
export function save() {
  if (persistG.__evzSaveTimer) return
  persistG.__evzSaveTimer = setTimeout(() => {
    persistG.__evzSaveTimer = null
    db.saveState(serialize()).catch((e) => console.error('[evenzo] save failed', e instanceof Error ? e.message : e))
  }, 250)
}
export async function flush() {
  if (persistG.__evzSaveTimer) clearTimeout(persistG.__evzSaveTimer)
  persistG.__evzSaveTimer = null
  await db.saveState(serialize())
}

function requireVerified(t: Trader | undefined): Trader {
  if (!t) throw new FloorError('Join the floor first', 401)
  if (!t.verified) throw new FloorError('Verify your Digital ID Tag first — browsing is open, trading is for verified traders only', 403)
  return t
}

// ---------- photos ----------
export function recordPhoto(traderId: string, id: string, purpose: PhotoPurpose, fp: Fingerprint) {
  state.photos.set(id, { id, ownerId: traderId, purpose, fp, at: Date.now(), used: false })
  save()
}
function takeFreshPhoto(traderId: string, photoId: unknown, purpose: PhotoPurpose | PhotoPurpose[]) {
  const ph = typeof photoId === 'string' ? state.photos.get(photoId) : undefined
  const okPurpose = Array.isArray(purpose) ? purpose.includes(ph?.purpose as PhotoPurpose) : ph?.purpose === purpose
  if (!ph || ph.ownerId !== traderId || !okPurpose) throw new FloorError('Take a fresh photo with the in-app camera first')
  if (ph.used) throw new FloorError('That photo was already used — take a fresh one')
  if (Date.now() - ph.at > 15 * 60_000) throw new FloorError('That photo is too old — take a fresh one')
  ph.used = true
  return ph
}
export function photoOwner(id: string) {
  return state.photos.get(id) ?? null
}

// ---------- Digital ID Tag verification (passkey + live selfie) ----------
export function getTraderAuth(traderId: string) {
  const t = state.traders.get(traderId)
  if (!t) throw new FloorError('Join the floor first', 401)
  return { id: t.id, name: t.name, tag: t.tag, verified: t.verified ?? null, challenge: t.challenge ?? null }
}
export function setChallenge(traderId: string, value: string) {
  const t = state.traders.get(traderId)
  if (!t) throw new FloorError('Join the floor first', 401)
  t.challenge = { value, at: Date.now() }
}
export function takeChallenge(traderId: string) {
  const t = state.traders.get(traderId)
  const c = t?.challenge
  if (t) t.challenge = null
  if (!c || Date.now() - c.at > 5 * 60_000) throw new FloorError('The security check expired — try again')
  return c.value
}
export function completeVerification(traderId: string, cred: { credentialId: string; publicKey: string; counter: number; transports?: string[] }, selfieId: unknown) {
  const t = state.traders.get(traderId)
  if (!t) throw new FloorError('Join the floor first', 401)
  if (t.verified) throw new FloorError('Your Tag is already verified', 409)
  const ph = takeFreshPhoto(traderId, selfieId, 'selfie')
  t.verified = { at: Date.now(), ...cred, selfieId: ph.id }
  issueFoundingStamp(t)
  save()
}

// ---------- THE FIRST 50 — Founding Traders ----------
export const FOUNDING_TOTAL = 50 as const
/** Issues the next Founding Trader stamp (#1..#50) to a trader who just verified. Permanent; never issued after #50; never re-issued. */
function issueFoundingStamp(t: Trader, at = Date.now()) {
  if (t.foundingNumber || !t.verified) return false
  const seq = Math.max(0, state.meta.foundingSeq ?? 0)
  if (seq >= FOUNDING_TOTAL) {
    t.foundingNumber = null
    t.foundingIssuedAt = null
    return false
  }
  state.meta.foundingSeq = seq + 1
  t.foundingNumber = state.meta.foundingSeq
  t.foundingIssuedAt = at
  return true
}
/** One-time: traders who verified before this feature shipped get their stamps in verification order (still capped at 50). */
function backfillFounding() {
  if (state.meta.foundingBackfilled) return
  const pending = [...state.traders.values()].filter((t) => t.verified && !t.foundingNumber).sort((a, b) => a.verified!.at - b.verified!.at)
  for (const t of pending) issueFoundingStamp(t, t.verified!.at)
  state.meta.foundingBackfilled = true
}
export function foundingStats(): FoundingStats {
  const claimed = Math.min(FOUNDING_TOTAL, Math.max(0, state.meta.foundingSeq ?? 0))
  return { foundingTotal: FOUNDING_TOTAL, foundingClaimed: claimed, foundingRemaining: FOUNDING_TOTAL - claimed }
}
/** Sort key: Founding Traders first (#1..#50), then everyone else. */
const foundingKey = (n: number | null | undefined) => n ?? 1e9
export function bumpCounter(traderId: string, counter: number) {
  const t = state.traders.get(traderId)
  if (t?.verified) { t.verified.counter = counter; save() }
}

export class FloorError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message)
  }
}

function cleanText(value: unknown, field: string, max: number, required = false) {
  if (value === undefined || value === null) value = ''
  if (typeof value !== 'string') throw new FloorError(`${field} must be text`)
  const text = value.replace(/\s+/g, ' ').trim()
  if (required && !text) throw new FloorError(`${field} is required`)
  if (text.length > max) throw new FloorError(`${field} must be ${max} characters or fewer`)
  return text
}

// ---------- Digital Product Tag verification (listing time + trade time) ----------
function tagSealOf(i: Item) {
  return createHash('sha256').update([i.id, i.title, i.category, i.micro, i.brand ?? '', i.photoId ?? ''].join('|')).digest('hex').slice(0, 24)
}
function tagCheck(i: Item): { ok: boolean; reason: string | null } {
  if (!i.photoId || !state.photos.get(i.photoId)) return { ok: false, reason: 'no sealed in-app photo on its Digital Product Tag' }
  if (!i.tagSeal) i.tagSeal = tagSealOf(i)
  if (i.tagSeal !== tagSealOf(i)) return { ok: false, reason: 'its details no longer match the sealed Digital Product Tag' }
  return { ok: true, reason: null }
}
function requireTagMatch(i: Item) {
  const c = tagCheck(i)
  if (!c.ok) throw new FloorError('Trade blocked — "' + i.title + '" does not match its Digital Product Tag: ' + c.reason + '.', 400)
}

function parseMeetAt(value: unknown) {
  if (typeof value !== 'string') throw new FloorError('Pick a meet time')
  const date = new Date(value)
  const ms = date.getTime()
  if (Number.isNaN(ms)) throw new FloorError('Pick a valid meet time')
  const now = Date.now()
  if (ms < now - 5 * 60_000) throw new FloorError('Meet time has to be in the future')
  if (ms > now + 60 * DAY_MS) throw new FloorError('Meet time has to be within 60 days')
  return date.toISOString()
}

const SLOT_MS = 15 * 60_000

const MEET_TZ = 'America/New_York'
const MEET_OPEN_HOUR = 10
const MEET_CLOSE_HOUR = 20

const nyParts = new Intl.DateTimeFormat('en-US', {
  timeZone: MEET_TZ,
  hourCycle: 'h23',
  weekday: 'short',
  hour: 'numeric',
  minute: 'numeric',
})

function nyClock(ms: number) {
  const parts = Object.fromEntries(nyParts.formatToParts(new Date(ms)).map((p) => [p.type, p.value]))
  return { hour: Number(parts.hour), minute: Number(parts.minute), weekday: String(parts.weekday) }
}

// Steps through 15-minute slots so DST shifts never put a meet outside Manhattan meet hours.
function nextOpenSlot(fromMs: number) {
  let ms = Math.ceil(fromMs / SLOT_MS) * SLOT_MS
  for (let i = 0; i < 4 * 24 * 2; i++) {
    const { hour } = nyClock(ms)
    if (hour >= MEET_OPEN_HOUR && hour < MEET_CLOSE_HOUR) return ms
    ms += SLOT_MS
  }
  return ms
}

function proposeMeetAt(now: number) {
  return new Date(nextOpenSlot(now + 45 * 60_000)).toISOString()
}

function startOfNextNyDay(ms: number) {
  let t = ms
  const start = nyClock(ms).weekday
  while (nyClock(t).weekday === start) t += SLOT_MS
  return t
}

function shiftMeetAt(current: string, shift: unknown, now: number) {
  const base = Math.max(new Date(current).getTime(), new Date(proposeMeetAt(now)).getTime())
  if (shift === 'later') return new Date(nextOpenSlot(base + 2 * 60 * 60_000)).toISOString()
  if (shift === 'tomorrow') {
    const { hour, minute } = nyClock(base)
    const dayStart = startOfNextNyDay(base)
    return new Date(nextOpenSlot(dayStart + (hour * 60 + minute) * 60_000)).toISOString()
  }
  if (shift === 'weekend') {
    let t = startOfNextNyDay(base)
    while (nyClock(t).weekday !== 'Sat') t = startOfNextNyDay(t)
    return new Date(nextOpenSlot(t + 12 * 60 * 60_000)).toISOString()
  }
  return null
}

function party(t: Trader): FeedParty {
  return { id: t.id, name: t.name, neighborhood: t.neighborhood, kind: t.kind, accountType: accountTypeOf(t.kind), businessName: t.businessName ?? null, foundingNumber: t.foundingNumber ?? null }
}

function pushFeed(event: Omit<FeedEvent, 'id' | 'at'>) {
  state.feed.unshift({ ...event, id: randomUUID(), at: Date.now() })
  if (state.feed.length > FEED_LIMIT) state.feed.length = FEED_LIMIT
}

function newTag() {
  const hex = randomBytes(4).toString('hex').toUpperCase()
  return `EVZ-${hex.slice(0, 4)}-${hex.slice(4)}`
}

/** Business / Showroom details: a Business needs a Business Name; Individuals never carry business fields. */
function businessFields(kind: TraderKind, nameIn: unknown, focusIn: unknown) {
  if (accountTypeOf(kind) !== 'business') return { businessName: null, businessFocus: null }
  const businessName = cleanText(nameIn, 'Business name', 60, true)
  if (businessName.length < 2) throw new FloorError('Business name must be at least 2 characters')
  const businessFocus = cleanText(focusIn, 'What you trade', 120) || null
  return { businessName, businessFocus }
}

export function joinFloor(input: { name: unknown; neighborhood: unknown; kind: unknown; businessName?: unknown; businessFocus?: unknown }) {
  if (input.name !== undefined && typeof input.name !== 'string') throw new FloorError('Name must be text')
  // Names are kept exactly as typed: only the ends are trimmed; internal spaces are never stripped or collapsed.
  const name = String(input.name ?? '').replace(/[\t\r\n]/g, ' ').trim()
  if (!name) throw new FloorError('Name is required')
  if (name.length > 40) throw new FloorError('Name must be 40 characters or fewer')
  if (name.length < 2) throw new FloorError('Name must be at least 2 characters')
  if (!isNeighborhoodId(input.neighborhood)) throw new FloorError('Pick your neighborhood')
  if (!isTraderKind(input.kind)) throw new FloorError('Pick who is trading')
  const biz = businessFields(input.kind, input.businessName, input.businessFocus)
  const now = Date.now()
  const trader: Trader = {
    id: randomUUID(),
    name,
    kind: input.kind,
    ...(biz.businessName ? biz : {}),
    neighborhood: input.neighborhood,
    tag: newTag(),
    joinedAt: now,
    lastSeen: now,
  }
  const sessionId = randomBytes(32).toString('base64url')
  state.traders.set(trader.id, trader)
  state.sessions.set(sessionId, trader.id)
  save()
  return { sessionId, traderId: trader.id }
}

/** Profile: switch between Individual and Business / Showroom, or update Business Name & What We Trade. Photo + Item Story rules are untouched. */
export function updateAccountType(traderId: string, input: { kind: unknown; businessName?: unknown; businessFocus?: unknown }) {
  const t = state.traders.get(traderId)
  if (!t) throw new FloorError('Join the floor first', 401)
  if (!isTraderKind(input.kind)) throw new FloorError('Pick who is trading')
  const biz = businessFields(input.kind, input.businessName, input.businessFocus)
  t.kind = input.kind
  t.businessName = biz.businessName
  t.businessFocus = biz.businessFocus
  save()
}

// ---------- Returning-trader Sign In (never creates a new trader) ----------
const norm = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase()
const squash = (s: string) => s.replace(/\s+/g, '').toLowerCase()

/** Finds existing traders by Digital Tag (EVZ-XXXX-XXXX) or exact trader name (case-insensitive). */
export function findTradersForSignIn(handle: unknown) {
  const q = cleanText(handle, 'Trader name or Digital Tag', 40, true)
  const n = norm(q)
  const all = [...state.traders.values()]
  const byTag = all.filter((t) => t.tag.toLowerCase() === n)
  const exact = byTag.length ? byTag : all.filter((t) => norm(t.name) === n)
  // Names keep their spaces exactly as typed; sign-in also finds "Colette Test" when typed "ColetteTest" (and vice versa).
  const matches = exact.length ? exact : all.filter((t) => squash(t.name) === squash(q))
  return matches.map((t) => ({ id: t.id, name: t.name, tag: t.tag, neighborhood: t.neighborhood, verified: !!t.verified }))
}

export function traderByCredentialId(credentialId: string) {
  const t = [...state.traders.values()].find((x) => x.verified?.credentialId === credentialId)
  return t ? t.id : null
}

/** Opens a fresh session for an EXISTING trader. */
export function openSessionForTrader(traderId: string) {
  const t = state.traders.get(traderId)
  if (!t) throw new FloorError('No Evenzo account matches that', 404)
  const sessionId = randomBytes(32).toString('base64url')
  state.sessions.set(sessionId, traderId)
  t.lastSeen = Date.now()
  save()
  return { sessionId, traderId }
}

export function traderIdForSession(sessionId: string | undefined) {
  if (!sessionId) return null
  const id = state.sessions.get(sessionId)
  return id && state.traders.has(id) ? id : null
}

export function leaveFloor(sessionId: string) {
  const id = state.sessions.get(sessionId)
  if (id) {
    const trader = state.traders.get(id)
    if (trader) trader.lastSeen = 0
  }
  state.sessions.delete(sessionId)
  save()
}

export function touch(traderId: string) {
  const trader = state.traders.get(traderId)
  if (trader) trader.lastSeen = Date.now()
}

/** Optional brand / size / weight (older listings simply do not have them). */
function optionalSpecs(input: Record<string, unknown>) {
  const out: { brand?: string; size?: string; weight?: string; fitNotes?: string; model?: string; year?: string; itemType?: string } = {}
  const model = cleanText(input.model, 'Model', 60)
  const itemType = cleanText(input.itemType, 'Type', 40)
  const year = cleanText(input.year, 'Year', 4)
  if (year && (!/^\d{4}$/.test(year) || Number(year) < 1800 || Number(year) > 2100)) throw new FloorError('Year must be a 4-digit year like 2019')
  if (model) out.model = model
  if (itemType) out.itemType = itemType
  if (year) out.year = year
  const fit = cleanText(input.fitNotes, 'Fit notes', 160)
  if (fit) out.fitNotes = fit
  const brand = cleanText(input.brand, 'Brand', 40)
  const size = cleanText(input.size, 'Size', 40)
  const weight = cleanText(input.weight, 'Weight', 30)
  if (brand) out.brand = canonicalBrand(brand)
  if (size) out.size = size
  if (weight) out.weight = weight
  return out
}

/** Read-only view of the floor for Beck & Becka's trade intelligence. */
export function rawFloor() {
  return { items: [...state.items.values()].filter((i) => !i.heldDropId), offers: [...state.offers.values()], traders: state.traders }
}

export interface ExpertDrop {
  id: string
  title: string
  type: 'sample-sale' | 'drop'
  status: 'upcoming' | 'open' | 'closed'
  entries: { traderId: string; itemId: string; status: 'in' | 'passed' | 'stalled' }[]
  links: { traderId: string; giveItemId: string; toId: string; getItemId: string; fromId: string; doneAt: number | null }[]
}
/** Everything Beck & Becka read: all items INCLUDING pieces held in Drops, offers, traders and every Drop (with completed links). */
export function rawExpertData() {
  tickDrops()
  return {
    items: [...state.items.values()],
    offers: [...state.offers.values()],
    traders: state.traders,
    drops: [...state.drops.values()].map((d): ExpertDrop => ({
      id: d.id, title: d.title, type: d.type, status: d.status,
      entries: d.entries.map((e) => ({ traderId: e.traderId, itemId: e.itemId, status: e.status })),
      links: d.links.map((l) => ({ traderId: l.traderId, giveItemId: l.giveItemId, toId: l.toId, getItemId: l.getItemId, fromId: l.fromId, doneAt: l.doneAt ?? null })),
    })),
  }
}
/** Item tags (same shape as the floor) for pieces currently entered in a Drop, so Beck can show them with their Product Tag. */
export function expertDropTags(viewerId: string | null): ItemTag[] {
  const now = Date.now()
  const categories = computeCategoryStats(now)
  const micros = computeMicroStats(now)
  const offersByItem = new Map<string, number>()
  for (const o of state.offers.values()) offersByItem.set(o.toItemId, (offersByItem.get(o.toItemId) ?? 0) + 1)
  const out: ItemTag[] = []
  for (const item of state.items.values()) {
    if (!item.heldDropId || item.status !== 'available' || isExpired(item.expiresOn)) continue
    const owner = state.traders.get(item.ownerId)
    if (!owner) continue
    const d = state.drops.get(item.heldDropId)
    if (!d || d.status === 'closed') continue
    if (item.ownerId === viewerId) continue
    const hood = getNeighborhood(owner.neighborhood)!
    const cat = getCategory(item.category)!
    out.push({
      id: item.id, title: item.title, category: item.category, micro: item.micro,
      microStat: micros.find((s) => s.micro === item.micro)!,
      condition: normalizeCondition(item.condition) ?? item.condition, valueRef: item.valueRef, acquiredFrom: item.acquiredFrom, store: item.store, story: item.story,
      brand: item.brand ?? null, size: item.size ?? null, weight: item.weight ?? null, fitNotes: item.fitNotes ?? null, ...specTag(item),
      tradeHistory: item.tradeHistory ?? [],
      inDrop: { id: d.id, title: d.title },
      createdAt: item.createdAt, status: item.status, photoId: item.photoId ?? null, photoAt: item.photoAt ?? null,
      owner: summarize(owner, now),
      stat: categories.find((s) => s.category === item.category)!,
      offersReceived: offersByItem.get(item.id) ?? 0,
      adjacentPlacesUrl: mapsSearchUrl(cat.search + ' near ' + hood.name + ', New York, NY'),
      storeUrl: item.store ? mapsSearchUrl(item.store + ' near ' + hood.name + ', New York, NY') : null,
    })
  }
  return out
}


/** Category guidelines: the trader must confirm them, and Best-By dates are checked here (never trusted from the client). */
const BANNED_TITLE = /\b(oxycodone|adderall|xanax|fentanyl|opioids?|controlled substances?|prescription (drugs?|medications?|meds)|medications?|pills|syringes?|biohazard)\b/i

const FUTURE_BLUEPRINT_TITLE = /\b(bitcoin|ethereum|dogecoin|litecoin|cryptocurrency|cryptocurrencies|crypto tokens?|altcoins?|stablecoins?|nfts?|securities|shares of stock|stock shares|stock certificates?)\b/i

function guidelineFields(input: Record<string, unknown>, category: CategoryId, micro: MicroId, title: string) {
  const g = guidelineFor(category, micro, title)
  const out: { guidelineConfirmed?: boolean; guidelineSummary?: string; expiresOn?: string } = {}
  if (!g) return out
  const name = getCategory(category)?.name ?? 'category'
  if (input.guidelineConfirmed !== true) throw new FloorError('Confirm the ' + name + ' guidelines first — ' + g.summary)
  out.guidelineConfirmed = true
  out.guidelineSummary = g.summary
  if (input.expiresOn !== undefined && input.expiresOn !== null && typeof input.expiresOn !== 'string') throw new FloorError('Expiration / Best-By date must be text like 2027-03-31')
  const raw = typeof input.expiresOn === 'string' ? input.expiresOn.trim() : ''
  if (g.expiry !== 'none') {
    if (!raw) {
      if (g.expiry === 'required') throw new FloorError('Enter the Expiration / Best-By date (YYYY-MM-DD) — Evenzo only takes unexpired food, drinks and sealed products')
    } else {
      const problem = expiryProblem(raw)
      if (problem) throw new FloorError(problem)
      out.expiresOn = raw
    }
  }
  return out
}

const specTag = (item: Item) => ({
  placesLegalAccepted: item.placesLegalAccepted ?? null,
  legalGuidelinesAccepted: item.legalGuidelinesAccepted ?? null,
  stayWindow: item.stayWindow ?? null,
  swapDetails: item.swapDetails ?? null,
  model: item.model ?? null,
  year: item.year ?? null,
  itemType: item.itemType ?? null,
  guidelineConfirmed: item.guidelineConfirmed ?? null,
  guidelineSummary: item.guidelineSummary ?? null,
  expiresOn: item.expiresOn ?? null,
})

/** Every listing of an item someone offers to trade needs a real photo: checked first (without consuming it). */
function requireListingPhoto(traderId: string, photoId: unknown) {
  const ph = typeof photoId === 'string' && photoId ? state.photos.get(photoId) : undefined
  if (!ph || ph.ownerId !== traderId || (ph.purpose !== 'listing' && ph.purpose !== 'toss') || ph.used || Date.now() - ph.at > 15 * 60_000) {
    throw new FloorError(LISTING_PHOTO_MESSAGE)
  }
}

/** Trading Places listings (category picked, micro picked or placed by Beck) must carry the legal confirmation: HTTP 400 otherwise. */
function placesListing(input: Record<string, unknown>, kind: string | undefined) {
  if (isTradingPlaces(typeof input.category === 'string' ? input.category : undefined)) return true
  const m = typeof input.micro === 'string' && input.micro ? getMicro(input.micro) : undefined
  if (m) return isTradingPlaces(m.category)
  if (typeof input.title !== 'string') return false
  return isTradingPlaces(classifyItem(input.title.slice(0, 60), kind, typeof input.category === 'string' ? input.category : undefined).category)
}

function placesFields(input: Record<string, unknown>) {
  const stayWindow = cleanText(input.stayWindow, 'Swap dates / window', 80)
  const swapDetails = cleanText(input.swapDetails, 'House rules', 280)
  const bad = placesMoneyProblem(input.title, input.story, stayWindow, swapDetails, input.acquiredFrom, input.store)
  if (bad) throw new FloorError(bad)
  return { placesLegalAccepted: true as const, ...(stayWindow ? { stayWindow } : {}), ...(swapDetails ? { swapDetails } : {}) }
}

export function addItem(traderId: string, input: Record<string, unknown>) {
  const owner = requireVerified(state.traders.get(traderId))
  const isPlaces = placesListing(input, owner.kind)
  if (isPlaces && input.placesLegalAccepted !== true) throw new FloorError(PLACES_LEGAL_ERROR)
  if (input.legalGuidelinesAccepted !== true) throw new FloorError(LEGAL_ERROR)
  requireListingPhoto(traderId, input.photoId)
  const storyErr = descriptionProblem(input.story, { title: typeof input.title === 'string' ? input.title : '', category: typeof input.category === 'string' ? input.category : '' })
  if (storyErr) throw new FloorError(storyErr)
  const title = cleanText(input.title, 'Item name', 60, true)
  if (BANNED_TITLE.test(title)) throw new FloorError('Evenzo never takes prescription medications, controlled substances, or opened sterile / biohazard items')
  if (FUTURE_BLUEPRINT_TITLE.test(title)) throw new FloorError('Digital currencies and securities are part of the Evenzo Future Blueprint, pending licensing, and are not traded yet.')
  if (input.category !== undefined && input.category !== '' && !isCategoryId(input.category)) {
    throw new FloorError('Unknown category')
  }
  const microIn = typeof input.micro === 'string' && input.micro ? input.micro : undefined
  if (microIn) {
    const hm = getMicro(microIn)
    if (!hm) throw new FloorError('Unknown micro category')
    if (typeof input.category === 'string' && input.category && hm.category !== input.category) throw new FloorError('That micro category is not in that category')
  }
  const placement = classifyItem(
    title,
    owner.kind,
    typeof input.category === 'string' ? input.category : undefined,
    microIn,
  )
  const condition = normalizeCondition(input.condition)
  if (!condition) throw new FloorError('Pick a condition: New, Like New, Lightly Used or Used')
  const safety = conditionSafetyProblem(condition, placement.category, title, placement.micro)
  if (safety) throw new FloorError(safety)
  const valueRef = Number(input.valueRef)
  if (!Number.isInteger(valueRef) || valueRef < 1 || valueRef > 100_000) {
    throw new FloorError('Value reference must be a whole number from 1 to 100,000')
  }
  const item: Item = {
    id: randomUUID(),
    ownerId: traderId,
    title,
    category: placement.category,
    micro: placement.micro,
    condition,
    valueRef,
    acquiredFrom: cleanText(input.acquiredFrom, 'Where you got it', 80),
    store: cleanText(input.store, 'Store', 60),
    story: cleanText(input.story, 'Story', 280, true),
    ...optionalSpecs(input),
    ...guidelineFields(input, placement.category, placement.micro, title),
    ...(isPlaces ? placesFields(input) : {}),
    legalGuidelinesAccepted: true,
    createdAt: Date.now(),
    status: 'available',
  }
  const owned = [...state.items.values()].filter((i) => i.ownerId === traderId && i.status === 'available')
  if (owned.length >= 200) throw new FloorError('You can have up to 200 items on the floor')
  requireListingPhoto(traderId, input.photoId)
  const ph = takeFreshPhoto(traderId, input.photoId, ['listing', 'toss'])
  item.photoId = ph.id
  item.tagSeal = tagSealOf(item)
  item.photoAt = ph.at
  state.items.set(item.id, item)
  // First look: holders of a matching want get the item before it circulates on the floor.
  matchNewItemToWants(item)
  save()
  pushFeed({
    kind: 'listed',
    actor: party(owner),
    item: { title: item.title, category: item.category },
  })
  return { id: item.id, category: item.category, micro: item.micro, matched: placement.matched }
}

export function previewPlacement(title: unknown, kind?: string, category?: string) {
  const text = cleanText(title, 'Item name', 60)
  if (!text) return null
  return classifyItem(text, kind, category && isCategoryId(category) ? category : undefined)
}

// ---------- Community "Would you trade?" votes (real votes from verified traders only) ----------
export const pairKeyOf = (a: string, b: string) => [a, b].sort().join('|')

export function voteTally(pairKey: string, viewerId: string | null): VoteTally {
  let wouldTrade = 0
  let stretch = 0
  let mine: VoteTally['mine'] = null
  for (const v of state.votes.values()) {
    if (v.pairKey !== pairKey) continue
    if (v.vote === 'would_trade') wouldTrade++
    else stretch++
    if (v.traderId === viewerId) mine = v.vote
  }
  const total = wouldTrade + stretch
  return { pairKey, total, wouldTrade, stretch, pct: total ? Math.round((wouldTrade / total) * 100) : null, mine }
}

function votePair(a: unknown, b: unknown) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b) throw new FloorError('Pick the two items for this matchup')
  if (a === b) throw new FloorError('A matchup needs two different items')
  if (!state.items.has(a) || !state.items.has(b)) throw new FloorError('One of those items is no longer on Evenzo', 404)
  return pairKeyOf(a, b)
}

export function readVotes(viewerId: string | null, a: unknown, b: unknown) {
  return voteTally(votePair(a, b), viewerId)
}

/** Cast, switch or (tapping the same answer again) remove your vote on an item-to-item matchup. */
export function castVote(traderId: string, input: Record<string, unknown>) {
  requireVerified(state.traders.get(traderId))
  const pairKey = votePair(input.itemA, input.itemB)
  if (input.vote !== 'would_trade' && input.vote !== 'stretch') throw new FloorError('Vote would_trade or stretch')
  const key = pairKey + '#' + traderId
  const existing = state.votes.get(key)
  if (existing && existing.vote === input.vote) state.votes.delete(key)
  else state.votes.set(key, { id: existing?.id ?? randomUUID(), pairKey, traderId, vote: input.vote, at: Date.now() })
  save()
  return voteTally(pairKey, traderId)
}

const MESSAGE_MAX = 300

export function createOffer(traderId: string, input: Record<string, unknown>) {
  const from = requireVerified(state.traders.get(traderId))
  const toItem = typeof input.theirItemId === 'string' ? state.items.get(input.theirItemId) : undefined
  if (!toItem) throw new FloorError('That item is no longer on the floor', 404)
  let fromItem = typeof input.myItemId === 'string' ? state.items.get(input.myItemId) : undefined
  if (input.myItemId === undefined || input.myItemId === null) {
    const openPairs = new Set(
      [...state.offers.values()].filter((o) => o.status === 'open').map((o) => `${o.fromItemId}:${o.toItemId}`),
    )
    fromItem = [...state.items.values()]
      .filter((i) => i.ownerId === traderId && i.status === 'available' && !i.heldDropId && !openPairs.has(`${i.id}:${toItem.id}`))
      .sort((a, b) => Math.abs(a.valueRef - toItem.valueRef) - Math.abs(b.valueRef - toItem.valueRef))[0]
    if (!fromItem) throw new FloorError('Put an item up with the Plus first — that is what you trade with')
  }
  if (!fromItem || fromItem.ownerId !== traderId) throw new FloorError('Pick one of your items to offer')
  if (toItem.ownerId === traderId) throw new FloorError('You cannot trade with yourself')
  if (fromItem.status !== 'available' || toItem.status !== 'available') {
    throw new FloorError('One of those items has already traded', 409)
  }
  if (inOpenLot(fromItem.id) || inOpenLot(toItem.id)) {
    throw new FloorError('One of those items is held in a whole-lot offer', 409)
  }
  if (fromItem.heldDropId || toItem.heldDropId) throw new FloorError('One of those pieces is entered in a Drop right now — it trades there', 409)
  const duplicate = [...state.offers.values()].some(
    (o) => o.status === 'open' && o.fromItemId === fromItem.id && o.toItemId === toItem.id,
  )
  if (duplicate) throw new FloorError('You already have this exact offer open', 409)
  const to = state.traders.get(toItem.ownerId)!
  if (!to.verified) throw new FloorError('That trader has not verified their Tag yet', 409)
  requireTagMatch(fromItem)
  requireTagMatch(toItem)
  const now = Date.now()
  const meetAt = input.meetAt ? parseMeetAt(input.meetAt) : proposeMeetAt(now)
  const note = cleanText(input.message, 'Message', MESSAGE_MAX)
  const offer: Offer = {
    id: randomUUID(),
    fromId: from.id,
    toId: to.id,
    fromItemId: fromItem.id,
    toItemId: toItem.id,
    meetAt,
    turn: to.id,
    status: 'open',
    closedBySystem: false,
    lastAction: 'offered',
    lastActorId: from.id,
    createdAt: now,
    updatedAt: now,
    acceptedAt: null,
    history: [{ by: from.id, action: 'offered', at: now, meetAt }],
    messages: note ? [{ id: randomUUID(), by: from.id, text: note, at: now }] : [],
  }
  state.offers.set(offer.id, offer)
  // Once a wanter has made their offer, the item circulates on the floor as usual.
  for (const w of state.wants.values()) for (const m of w.matches) if (m.itemId === toItem.id) m.offered = true
  save()
  pushFeed({
    kind: 'offered',
    actor: party(from),
    counterpart: party(to),
    item: { title: fromItem.title, category: fromItem.category },
    otherItem: { title: toItem.title, category: toItem.category },
  })
  return offer.id
}

export function actOnOffer(traderId: string, offerId: string, input: Record<string, unknown>) {
  requireVerified(state.traders.get(traderId))
  const offer = state.offers.get(offerId)
  if (!offer || (offer.fromId !== traderId && offer.toId !== traderId)) {
    throw new FloorError('Offer not found', 404)
  }
  const action = input.action
  const note = cleanText(input.message, 'Message', MESSAGE_MAX)
  const addNote = (at: number) => {
    if (!note) return
    ;(offer.messages ??= []).push({ id: randomUUID(), by: traderId, text: note, at })
  }
  retireStoopDrops()
  if (action === 'message') {
    if (!note) throw new FloorError('Write a message first')
    if (offer.status === 'declined') throw new FloorError('This offer is closed — start a new offer to talk about another trade', 409)
    if (offer.status === 'accepted' && offer.completedAt) throw new FloorError('This trade is complete', 409)
    const at = Date.now()
    addNote(at)
    offer.updatedAt = at
    save()
    return
  }
  if (action === 'swap_photo' || action === 'swap_confirm' || action === 'cancel_swap' || action === 'stoop_choose' || action === 'stoop_meet') {
    swapStep(offer, traderId, action, input)
    save()
    return
  }
  if (offer.status !== 'open') throw new FloorError('This offer is already closed', 409)
  const isMyTurn = offer.turn === traderId
  const otherId = offer.fromId === traderId ? offer.toId : offer.fromId
  const me = state.traders.get(traderId)!
  const other = state.traders.get(otherId)!
  const now = Date.now()

  if (action === 'decline') {
    offer.status = 'declined'
    offer.lastAction = 'declined'
  } else {
    if (!isMyTurn) throw new FloorError('Waiting on the other trader to answer', 409)
    const fromItem = state.items.get(offer.fromItemId)!
    const toItem = state.items.get(offer.toItemId)!
    if (action === 'accept') {
      if (fromItem.status !== 'available' || toItem.status !== 'available') {
        throw new FloorError('One of these items has already traded', 409)
      }
      if (fromItem.heldDropId || toItem.heldDropId) throw new FloorError('One of these pieces is entered in a Drop right now — it trades there', 409)
      requireTagMatch(fromItem)
      requireTagMatch(toItem)
      offer.status = 'accepted'
      offer.lastAction = 'accepted'
      offer.acceptedAt = now
      offer.swap = {}
      offer.completedAt = null
      fromItem.status = 'traded'
      toItem.status = 'traded'
      for (const o of state.offers.values()) {
        if (
          o.id !== offer.id &&
          o.status === 'open' &&
          [o.fromItemId, o.toItemId].some((id) => id === fromItem.id || id === toItem.id)
        ) {
          o.status = 'declined'
          o.closedBySystem = true
          o.lastAction = 'declined'
          o.updatedAt = now
        }
      }
      const initiator = state.traders.get(offer.fromId)!
      const recipient = state.traders.get(offer.toId)!
      pushFeed({
        kind: 'accepted',
        actor: party(initiator),
        counterpart: party(recipient),
        item: { title: fromItem.title, category: fromItem.category },
        otherItem: { title: toItem.title, category: toItem.category },
        meetAt: offer.meetAt,
      })
    } else if (action === 'counter_time') {
      offer.meetAt = shiftMeetAt(offer.meetAt, input.shift, now) ?? parseMeetAt(input.meetAt)
      offer.lastAction = 'countered_time'
      offer.turn = otherId
      pushFeed({
        kind: 'countered_time',
        actor: party(me),
        counterpart: party(other),
        item: { title: fromItem.title, category: fromItem.category },
        otherItem: { title: toItem.title, category: toItem.category },
      })
    } else if (action === 'counter_item') {
      const side = input.side === 'mine' ? 'mine' : 'theirs'
      const item = typeof input.itemId === 'string' ? state.items.get(input.itemId) : undefined
      const expectedOwner = side === 'mine' ? traderId : otherId
      if (!item || item.ownerId !== expectedOwner || item.status !== 'available' || item.heldDropId) {
        throw new FloorError('Pick an available item for the counter')
      }
      const iAmFrom = offer.fromId === traderId
      const swapsFromSide = (iAmFrom && side === 'mine') || (!iAmFrom && side === 'theirs')
      if (swapsFromSide) offer.fromItemId = item.id
      else offer.toItemId = item.id
      offer.lastAction = 'countered_item'
      offer.turn = otherId
      const newFrom = state.items.get(offer.fromItemId)!
      const newTo = state.items.get(offer.toItemId)!
      pushFeed({
        kind: 'countered_item',
        actor: party(me),
        counterpart: party(other),
        item: { title: newFrom.title, category: newFrom.category },
        otherItem: { title: newTo.title, category: newTo.category },
      })
      if (offer.history.length === 1) offer.answeredAt = now
      offer.history.push({ by: traderId, action: 'countered_item', at: now, itemId: item.id })
      offer.lastActorId = traderId
      offer.updatedAt = now
      addNote(now)
      save()
      return
    } else {
      throw new FloorError('Unknown action')
    }
  }
  if (offer.history.length === 1) offer.answeredAt = now
  offer.history.push({
    by: traderId,
    action: offer.lastAction,
    at: now,
    meetAt: offer.lastAction === 'countered_time' ? offer.meetAt : undefined,
  })
  offer.lastActorId = traderId
  offer.updatedAt = now
  addNote(now)
  save()
}

// ---------- Safe Trade Spots & tracked handoffs ----------
const HANDOFF_ALERT_GUIDANCE = 'Step away to a staffed public space. Call 911 in an emergency.'
function handoffError(fn: () => string): string {
  try { return fn() } catch (e) { throw new FloorError(e instanceof Error ? e.message : 'Could not use that spot') }
}
/** One handoff step on an accepted trade: pick_spot, check_in, safety_alert, resume. Stored inside the offer JSON. */
export function handoffAction(traderId: string, offerId: string, input: Record<string, unknown>) {
  requireVerified(state.traders.get(traderId))
  const offer = state.offers.get(offerId)
  if (!offer || (offer.fromId !== traderId && offer.toId !== traderId)) throw new FloorError('Offer not found', 404)
  if (offer.status !== 'accepted') throw new FloorError('Safe Trade Spots open once the trade is accepted', 409)
  if (offer.completedAt) throw new FloorError('This trade is complete', 409)
  const now = Date.now()
  const me = state.traders.get(traderId)!
  const say = (text: string) => { (offer.messages ??= []).push({ id: randomUUID(), by: traderId, text, at: now }) }
  const h = offer.handoff
  const action = input.action
  if (action === 'pick_spot') {
    if (h?.paused) throw new FloorError('This handoff is paused for safety — resume it first', 409)
    if (h && Object.keys(h.checkIns).length) throw new FloorError('Someone has already checked in, so the spot is locked', 409)
    const safe = getSafeSpot(input.spotId)
    let spotName: string
    if (safe) spotName = safe.name
    else if (input.spotId) throw new FloorError('Unknown Safe Trade Spot')
    else spotName = handoffError(() => validateCustomSpot(input.customName))
    const meetAt = input.meetAt ? parseMeetAt(input.meetAt) : h?.meetAt ?? offer.meetAt
    offer.handoff = { spotId: safe?.id, spotName, custom: !safe, spotBy: traderId, spotAt: now, meetAt, checkIns: {}, paused: false, events: h?.events ?? [] }
    say('Safe Trade Spot: ' + spotName + ' · ' + new Date(meetAt).toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' ET')
  } else if (action === 'check_in') {
    if (!h?.spotName) throw new FloorError('Pick a Safe Trade Spot first', 409)
    if (h.paused) throw new FloorError('This handoff is paused for safety. ' + HANDOFF_ALERT_GUIDANCE, 409)
    if (h.checkIns[traderId]) throw new FloorError('You are already checked in', 409)
    h.checkIns[traderId] = now
    say(me.name + ' is here at ' + h.spotName)
  } else if (action === 'safety_alert') {
    const note = cleanText(input.note, 'Note', 200)
    const base: Handoff = h ?? { spotName: '', custom: true, spotBy: traderId, spotAt: now, meetAt: null, checkIns: {}, paused: false, events: [] }
    if (base.paused) throw new FloorError('This handoff is already paused', 409)
    base.paused = true
    base.pausedBy = traderId
    base.events.push({ id: randomUUID(), by: traderId, at: now, kind: 'alert', note })
    offer.handoff = base
    say('Safety alert: ' + me.name + ' paused the handoff. ' + HANDOFF_ALERT_GUIDANCE)
  } else if (action === 'resume') {
    if (!h?.paused) throw new FloorError('This handoff is not paused', 409)
    if (h.pausedBy !== traderId) throw new FloorError('Only the person who raised the alert can resume. You can still call off the swap.', 409)
    h.paused = false
    h.pausedBy = undefined
    h.events.push({ id: randomUUID(), by: traderId, at: now, kind: 'resume', note: '' })
    say(me.name + ' resumed the handoff')
  } else throw new FloorError('Unknown handoff action')
  offer.updatedAt = now
  save()
}

function handoffView(o: Offer, viewer: Trader, counterpart: Trader): HandoffView | null {
  if (o.status !== 'accepted') return null
  const h = o.handoff
  const spot = getSafeSpot(h?.spotId)
  const done = !!o.completedAt
  const paused = !!h?.paused
  const nameOf = (id: string) => state.traders.get(id)?.name ?? 'A trader'
  return {
    suggestions: suggestSafeSpots(viewer.neighborhood, counterpart.neighborhood),
    myAreaName: areaNameOf(viewer.neighborhood),
    theirAreaName: areaNameOf(counterpart.neighborhood),
    spot: h?.spotName
      ? {
          id: h.spotId ?? null,
          name: h.spotName,
          typeLabel: spot ? SAFE_SPOT_TYPE_LABEL[spot.type] : null,
          address: spot?.address ?? null,
          areaName: spot ? areaNameOf(spot.area) : null,
          custom: h.custom,
          why: spot ? SAFE_SPOT_WHY[spot.type] : 'A public place you chose together. Pick somewhere well lit, busy and open — never a private spot.',
        }
      : null,
    spotByMe: h?.spotBy === viewer.id,
    spotAt: h?.spotName ? h.spotAt : null,
    meetAt: h?.meetAt ?? null,
    checkIns: { me: h?.checkIns[viewer.id] ?? null, them: h?.checkIns[counterpart.id] ?? null },
    paused,
    pausedByMe: paused && h?.pausedBy === viewer.id,
    events: (h?.events ?? []).map((e) => ({ id: e.id, byMe: e.by === viewer.id, byName: nameOf(e.by), at: e.at, kind: e.kind, note: e.note })),
    canPick: !done && !paused && !(h && Object.keys(h.checkIns).length),
    safetyStatus: h?.safetyStatus ?? null,
  }
}

/** Real counts only: completed trades where a spot was chosen and both traders checked in. 0 when none. */
export function safeHandoffCounts(): SafeHandoffCounts {
  let total = 0
  const by = new Map<string, number>()
  for (const o of state.offers.values()) {
    if (o.status !== 'accepted' || !o.completedAt || o.handoff?.safetyStatus !== 'confirmed_safe') continue
    total++
    if (o.handoff.spotId) by.set(o.handoff.spotId, (by.get(o.handoff.spotId) ?? 0) + 1)
  }
  const spots: SafeHandoffCounts['spots'] = []
  for (const [id, count] of by) {
    const s = SAFE_SPOTS.find((x) => x.id === id)
    if (s) spots.push({ id, name: s.name, typeLabel: SAFE_SPOT_TYPE_LABEL[s.type], areaName: areaNameOf(s.area), count })
  }
  spots.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
  return { total, spots }
}

// Stoop Drop / curb drop-off is retired: nothing on Evenzo — luxury or everyday — is ever left unattended on a curb or stoop.
// Any legacy offer still stored with mode 'stoop' becomes a normal in-person Safe Trade Spot handoff (no DB migration).
export const STOOP_RETIRED = 'Stoop Drop / curb drop-off is retired. Every Evenzo trade is a quick, in-person Safe Trade Spot handoff — entire trade in minutes, nothing ever left unattended on a curb or stoop.'
function retireStoopDrops(persist = true) {
  let changed = false
  for (const o of state.offers.values()) {
    if (o.mode !== 'stoop') continue
    o.mode = 'meet'
    delete o.stoopWindowEnd
    changed = true
  }
  if (changed && persist) save()
}

// The swap: each giver takes a fresh in-app photo of the item at the handoff; it is compared with the listing photo, and
// the receiver confirms what they got matches the listing. The trade completes only when both items are confirmed.
function swapStep(offer: Offer, traderId: string, action: string, input: Record<string, unknown>) {
  if (offer.status !== 'accepted' || offer.completedAt) throw new FloorError('This trade is not waiting on a swap', 409)
  const now = Date.now()
  offer.swap ??= {}
  const itemIds = [offer.fromItemId, offer.toItemId]
  if (action === 'stoop_choose') {
    throw new FloorError(STOOP_RETIRED, 400)
  }
  if (action === 'stoop_meet') {
    // Legacy client call: every trade already meets in person at a Safe Trade Spot.
    offer.mode = 'meet'
    return
  }
  if (action === 'cancel_swap') {
    offer.status = 'declined'
    offer.lastAction = 'declined'
    offer.closedBySystem = true
    for (const id of itemIds) { const it = state.items.get(id); if (it) it.status = 'available' }
    offer.history.push({ by: traderId, action: 'declined', at: now })
    offer.lastActorId = traderId
    offer.updatedAt = now
    return
  }
  if (offer.handoff?.paused) throw new FloorError('This handoff is paused for safety. Step away to a staffed public space — call 911 in an emergency. The person who raised the alert can resume it.', 409)
  const itemId = typeof input.itemId === 'string' ? input.itemId : ''
  if (!itemIds.includes(itemId)) throw new FloorError('That item is not part of this trade')
  const item = state.items.get(itemId)!
  requireTagMatch(item)
  if (action === 'swap_photo') {
    if (item.ownerId !== traderId) throw new FloorError('Only the person handing over an item photographs it')
    const ph = takeFreshPhoto(traderId, input.photoId, 'swap')
    const listing = item.photoId ? state.photos.get(item.photoId) : undefined
    const score = listing ? similarity(listing.fp, ph.fp) : 0
    offer.swap[itemId] = { photoId: ph.id, score, at: now, confirmed: false }
  } else {
    if (item.ownerId === traderId) throw new FloorError('The person receiving the item confirms it')
    const side = offer.swap[itemId]
    if (!side) throw new FloorError('Waiting on the fresh handoff photo of this item')
    if (side.score < MATCH_THRESHOLD) {
      // Security: the product in hand must be the product its Digital Product Tag claims. A mismatch BLOCKS the trade — no override.
      throw new FloorError('Trade blocked — the handoff photo matches the Digital Product Tag only ' + side.score + '% (needs ' + MATCH_THRESHOLD + '%). The item in hand does not match its Tag. Ask for a fresh handoff photo of the right piece, or call off the swap.', 400)
    }
    side.confirmed = true
    side.confirmedAt = now
  }
  offer.updatedAt = now
  offer.lastActorId = traderId
  if (itemIds.every((id) => offer.swap![id]?.confirmed)) {
    offer.completedAt = now
    if (offer.handoff?.spotName) {
      offer.handoff.safetyStatus = offer.handoff.checkIns[offer.fromId] && offer.handoff.checkIns[offer.toId] ? 'confirmed_safe' : 'completed_unconfirmed'
    }
    const a = state.traders.get(offer.fromId)!
    const b = state.traders.get(offer.toId)!
    const fi = state.items.get(offer.fromItemId)!
    const ti = state.items.get(offer.toItemId)!
    offer.updatedAt = now
    pushFeed({ kind: 'completed', actor: party(a), counterpart: party(b), item: { title: fi.title, category: fi.category }, otherItem: { title: ti.title, category: ti.category } })
    a.completedTrades = (a.completedTrades ?? 0) + 1
    b.completedTrades = (b.completedTrades ?? 0) + 1
    ;(fi.tradeHistory ??= []).push({ at: now, via: 'trade', from: a.name, to: b.name })
    ;(ti.tradeHistory ??= []).push({ at: now, via: 'trade', from: b.name, to: a.name })
    stampOffer(offer, now)
    closeClearOutIfDone(fi.clearOutId)
    closeClearOutIfDone(ti.clearOutId)
  }
}

function computeCategoryStats(now: number): CategoryStat[] {
  const rows = new Map(
    CATEGORIES.map((c) => [
      c.id as CategoryId,
      { day: 0, week: 0, month: 0, valueSum: 0, valueN: 0, accepted: 0, declined: 0, listed: 0 },
    ]),
  )
  for (const offer of state.offers.values()) {
    const toItem = state.items.get(offer.toItemId)
    if (offer.status !== 'open' && !offer.closedBySystem && now - offer.updatedAt <= MONTH_MS && toItem) {
      const row = rows.get(toItem.category)!
      if (offer.status === 'accepted') row.accepted++
      else row.declined++
    }
    if (offer.status !== 'accepted' || !offer.completedAt) continue
    const age = now - offer.completedAt
    if (age > MONTH_MS) continue
    for (const itemId of [offer.fromItemId, offer.toItemId]) {
      const item = state.items.get(itemId)
      if (!item) continue
      const row = rows.get(item.category)!
      row.month++
      if (age <= DAY_MS) row.day++
      if (age <= WEEK_MS) {
        row.week++
        row.valueSum += item.valueRef
        row.valueN++
      }
    }
  }
  for (const item of state.items.values()) {
    if (item.status === 'available') rows.get(item.category)!.listed++
  }
  const dayTotal = [...rows.values()].reduce((s, r) => s + r.day, 0)
  const weekTotal = [...rows.values()].reduce((s, r) => s + r.week, 0)
  const monthTotal = [...rows.values()].reduce((s, r) => s + r.month, 0)
  return CATEGORIES.map((c) => {
    const r = rows.get(c.id)!
    const weekShare = weekTotal ? Math.round((r.week / weekTotal) * 100) : null
    const monthShare = monthTotal ? Math.round((r.month / monthTotal) * 100) : null
    const resolved = r.accepted + r.declined
    return {
      category: c.id,
      day: r.day,
      dayShare: dayTotal ? Math.round((r.day / dayTotal) * 100) : null,
      listed: r.listed,
      week: r.week,
      month: r.month,
      weekShare,
      monthShare,
      trend: weekShare !== null && monthShare !== null ? weekShare - monthShare : null,
      weekAvgValue: r.valueN ? Math.round(r.valueSum / r.valueN) : null,
      likelihood: resolved >= MIN_RESOLVED_FOR_LIKELIHOOD ? Math.round((r.accepted / resolved) * 100) : null,
      resolvedOffers: resolved,
    }
  })
}

function computeMicroStats(now: number): MicroStat[] {
  const rows = new Map<MicroId, { day: number; week: number; month: number; listed: number; online: Set<string> }>()
  for (const c of CATEGORIES) for (const m of c.micros) rows.set(m.id, { day: 0, week: 0, month: 0, listed: 0, online: new Set() })
  for (const offer of state.offers.values()) {
    if (offer.status !== 'accepted' || !offer.completedAt) continue
    const age = now - offer.completedAt
    if (age > MONTH_MS) continue
    for (const itemId of [offer.fromItemId, offer.toItemId]) {
      const item = state.items.get(itemId)
      if (!item) continue
      const row = rows.get(item.micro)!
      row.month++
      if (age <= WEEK_MS) row.week++
      if (age <= DAY_MS) row.day++
    }
  }
  for (const item of state.items.values()) {
    if (item.status !== 'available') continue
    const row = rows.get(item.micro)!
    row.listed++
    const owner = state.traders.get(item.ownerId)
    if (owner && now - owner.lastSeen <= ONLINE_WINDOW_MS) row.online.add(owner.id)
  }
  const sum = (k: 'day' | 'week' | 'month') => [...rows.values()].reduce((s, r) => s + r[k], 0)
  const [dayT, weekT, monthT] = [sum('day'), sum('week'), sum('month')]
  return [...rows.entries()].map(([id, r]) => {
    const weekShare = weekT ? Math.round((r.week / weekT) * 100) : null
    const monthShare = monthT ? Math.round((r.month / monthT) * 100) : null
    return {
      micro: id,
      category: getMicro(id)!.category,
      day: r.day,
      week: r.week,
      month: r.month,
      dayShare: dayT ? Math.round((r.day / dayT) * 100) : null,
      weekShare,
      trend: weekShare !== null && monthShare !== null ? weekShare - monthShare : null,
      listed: r.listed,
      onlineTraders: r.online.size,
    }
  })
}

/**
 * Beck's even floor: interleave items round-robin across micro categories (newest first inside each),
 * and rotate the starting micro category so no lane is permanently first. Order is by match, never popularity.
 */
function evenDistribute(items: Item[], now: number) {
  const lanes = new Map<string, Item[]>()
  for (const item of [...items].sort((a, b) => b.createdAt - a.createdAt)) {
    const lane = lanes.get(item.micro) ?? []
    lane.push(item)
    lanes.set(item.micro, lane)
  }
  const order = [...lanes.keys()].sort()
  const rotate = order.length ? Math.floor(now / 60_000) % order.length : 0
  const rotated = [...order.slice(rotate), ...order.slice(0, rotate)]
  const out: Item[] = []
  for (let round = 0; out.length < items.length; round++) {
    for (const key of rotated) {
      const next = lanes.get(key)![round]
      if (next) out.push(next)
    }
  }
  return out
}

function computeMovers(now: number): NeighborhoodMover[] {
  const byHood = new Map<NeighborhoodId, Map<CategoryId, number>>()
  for (const offer of state.offers.values()) {
    if (offer.status !== 'accepted' || !offer.completedAt || now - offer.completedAt > WEEK_MS) continue
    for (const itemId of [offer.fromItemId, offer.toItemId]) {
      const item = state.items.get(itemId)
      const owner = item && state.traders.get(item.ownerId)
      if (!item || !owner) continue
      const counts = byHood.get(owner.neighborhood) ?? new Map<CategoryId, number>()
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1)
      byHood.set(owner.neighborhood, counts)
    }
  }
  return [...byHood.entries()]
    .map(([neighborhood, counts]) => {
      const total = [...counts.values()].reduce((s, n) => s + n, 0)
      const [category, count] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]
      return { neighborhood, category, count, share: Math.round((count / total) * 100) }
    })
    .sort((a, b) => b.count - a.count)
}

function monogramOf(name: string) {
  const w = name.trim().split(/\s+/).filter(Boolean)
  const ini = (w.length > 1 ? w[0][0] + w[1][0] : (w[0] ?? '?').slice(0, 2)).toUpperCase()
  return ini
}
function summarize(trader: Trader, now: number): TraderSummary {
  const c = consistencyOf(trader.id)
  const first = (stampsByTrader.get(trader.id) ?? [])[0]
  const avatarId = trader.avatarPhotoId ?? trader.verified?.selfieId ?? null
  return {
    id: trader.id,
    name: trader.name,
    kind: trader.kind,
    accountType: accountTypeOf(trader.kind),
    businessName: trader.businessName ?? null,
    businessFocus: trader.businessFocus ?? null,
    neighborhood: trader.neighborhood,
    tag: trader.tag,
    tagVerified: !!trader.verified,
    idVerified: !!trader.verified,
    selfieId: trader.verified?.selfieId ?? null,
    avatarPhotoId: avatarId,
    avatarUrl: avatarId ? '/api/photos/' + avatarId : null,
    customAvatar: !!trader.avatarPhotoId,
    monogram: monogramOf(trader.name),
    online: now - trader.lastSeen <= ONLINE_WINDOW_MS,
    joinedAt: trader.joinedAt,
    tradesCompleted: c.total,
    firstTradeAt: first?.stampedAt ?? null,
    firstTradeStampId: first?.id ?? null,
    consistencyTier: c.tier,
    foundingNumber: trader.foundingNumber ?? null,
    foundingIssuedAt: trader.foundingIssuedAt ?? null,
  }
}

function emptyBands(): BandRows {
  return { close: { answered: 0, accepted: 0 }, fair: { answered: 0, accepted: 0 }, wide: { answered: 0, accepted: 0 } }
}
/** Real answered offers (accepted or declined by a trader — never system closures) bucketed by value-gap band. */
function computeTradeBands(): TradeBands {
  const all = emptyBands()
  const byCategory: Record<string, BandRows> = {}
  for (const o of state.offers.values()) {
    if (o.status === 'open' || o.closedBySystem) continue
    const a = state.items.get(o.fromItemId)
    const b = state.items.get(o.toItemId)
    if (!a || !b) continue
    const band = bandOf(gapPctOf(a.valueRef, b.valueRef))
    const rows = (byCategory[b.category] ??= emptyBands())
    for (const r of [all, rows]) {
      r[band].answered++
      if (o.status === 'accepted') r[band].accepted++
    }
  }
  return { all, byCategory }
}
/**
 * Real decision outcomes by value-gap band: of offers the other trader answered (first response: accept, counter or decline),
 * and of accepted offers how many finished the full handoff. Nothing is seeded.
 */
function computeChoiceBands(): ChoiceBands {
  const blank = (): ChoiceRow => ({ answered: 0, accepted: 0, countered: 0, declined: 0, swapAccepted: 0, swapCompleted: 0 })
  const rows = (): ChoiceRows => ({ close: blank(), fair: blank(), wide: blank() })
  const all = rows()
  const byCategory: Record<string, ChoiceRows> = {}
  for (const o of state.offers.values()) {
    const a = state.items.get(o.fromItemId)
    const b = state.items.get(o.toItemId)
    if (!a || !b) continue
    const band = bandOf(gapPctOf(a.valueRef, b.valueRef))
    const resp = o.history[1]
    const swapAccepted = o.status === 'accepted'
    if (!resp && !swapAccepted) continue
    const cat = (byCategory[b.category] ??= rows())
    for (const r of [all[band], cat[band]]) {
      if (resp) {
        r.answered++
        if (resp.action === 'accepted') r.accepted++
        else if (resp.action === 'declined') r.declined++
        else r.countered++
      }
      if (swapAccepted) {
        r.swapAccepted++
        if (o.completedAt) r.swapCompleted++
      }
    }
  }
  return { all, byCategory }
}
/** Real elapsed time of every completed trade (offer / clear-out lot / drop link), most recent 500. */
function computeTiming(): TimingSample[] {
  const out: (TimingSample & { at: number })[] = []
  for (const o of state.offers.values()) {
    if (o.status !== 'accepted' || !o.completedAt) continue
    const fi = state.items.get(o.fromItemId)
    const ti = state.items.get(o.toItemId)
    if (!fi || !ti || o.completedAt < o.createdAt) continue
    out.push({ at: o.completedAt, ms: Math.round(o.completedAt - o.createdAt), category: ti.category, mode: offerType(o, fi, ti) })
  }
  for (const l of state.lots.values()) {
    if (!l.completedAt || l.completedAt < l.createdAt) continue
    const first = state.items.get(l.pieceIds[0])
    out.push({ at: l.completedAt, ms: Math.round(l.completedAt - l.createdAt), category: first?.category ?? 'other', mode: 'Clear-Out' })
  }
  for (const d of state.drops.values()) {
    const start = d.openedAt ?? d.createdAt
    for (const l of d.links ?? []) {
      if (!l.doneAt || l.doneAt < start) continue
      out.push({ at: l.doneAt, ms: Math.round(l.doneAt - start), category: dropCat(d), mode: d.type === 'sample-sale' ? 'Sample-Sale Drop' : 'Drop' })
    }
  }
  return out.sort((x, y) => y.at - x.at).slice(0, 500).map(({ ms, category, mode }) => ({ ms, category, mode }))
}
/** Real Drop link answers: links accepted vs links passed on or stalled, and links whose handoff finished. */
function computeDropLinkStats(): DropLinkStats {
  const s: DropLinkStats = { accepted: 0, passed: 0, done: 0 }
  for (const d of state.drops.values()) {
    for (const l of d.links ?? []) {
      if (l.acceptedAt) s.accepted++
      if (l.doneAt) s.done++
    }
    if (d.openedAt) for (const e of d.entries) if (e.status === 'passed' || e.status === 'stalled') s.passed++
  }
  return s
}
/** Value-ref baselines per micro category / category from real listings plus items in completed swaps this month. */
function computeBaselines(now: number): ValueBaselines {
  const ids = new Set<string>()
  for (const i of state.items.values()) if (i.status === 'available') ids.add(i.id)
  for (const o of state.offers.values()) {
    if (o.status === 'accepted' && o.completedAt && now - o.completedAt <= MONTH_MS) { ids.add(o.fromItemId); ids.add(o.toItemId) }
  }
  // Completed Drop / Sample-Sale Drop links this month (each moved piece once) and pieces entered in active drops.
  const dropMoved = new Set<string>()
  const sampleMoved = new Set<string>()
  const inActiveDrop = new Set<string>()
  for (const d of state.drops.values()) {
    for (const l of d.links) {
      if (l.doneAt && now - l.doneAt <= MONTH_MS) {
        for (const id of [l.giveItemId, l.getItemId]) { ids.add(id); dropMoved.add(id); if (d.type === 'sample-sale') sampleMoved.add(id) }
      }
    }
    if (d.status !== 'closed') for (const e of d.entries) if (e.status === 'in') { inActiveDrop.add(e.itemId); if (d.type === 'sample-sale') sampleMoved.add(e.itemId) }
  }
  const micros: Record<string, number[]> = {}
  const cats: Record<string, number[]> = {}
  const brands: Record<string, number[]> = {}
  const dropsV: number[] = []
  const sampleV: number[] = []
  for (const id of ids) {
    const i = state.items.get(id)
    if (!i) continue
    ;(micros[i.micro] ??= []).push(i.valueRef)
    ;(cats[i.category] ??= []).push(i.valueRef)
    if (i.brand) (brands[i.brand.trim().toLowerCase()] ??= []).push(i.valueRef)
    if (dropMoved.has(id) || inActiveDrop.has(id)) dropsV.push(i.valueRef)
    if (sampleMoved.has(id)) sampleV.push(i.valueRef)
  }
  const row = (v: number[]) => ({ n: v.length, avg: Math.round(v.reduce((s, x) => s + x, 0) / v.length), min: Math.min(...v), max: Math.max(...v) })
  return {
    micros: Object.fromEntries(Object.entries(micros).map(([k, v]) => [k, row(v)])),
    categories: Object.fromEntries(Object.entries(cats).map(([k, v]) => [k, row(v)])),
    brands: Object.fromEntries(Object.entries(brands).map(([k, v]) => [k, row(v)])),
    drops: dropsV.length ? row(dropsV) : null,
    sampleSale: sampleV.length ? row(sampleV) : null,
  }
}

function coachingFor(item: Item, stat: CategoryStat, offersReceived: number) {
  const name = getCategory(item.category)!.name
  const tips: string[] = []
  if (!item.story) tips.push("Add the owner's story — where it has been and why it matters. A story gives the other side a reason.")
  if (!item.acquiredFrom || !item.store) tips.push('Fill in where you got it and the store it came from so the Product Tag is complete.')
  if (stat.weekAvgValue !== null) {
    const diff = Math.round(((item.valueRef - stat.weekAvgValue) / stat.weekAvgValue) * 100)
    if (diff >= 30) tips.push(`Your value reference is ${diff}% above this week's ${name} trades. A closer reference makes the tally land.`)
    else if (diff <= -30) tips.push(`Your value reference is ${Math.abs(diff)}% below this week's ${name} trades — you may be under-asking.`)
  }
  if (stat.trend !== null && stat.trend > 0) tips.push(`${name} is moving up this week (+${stat.trend} pts of share). This is a good week to have it on the floor.`)
  else if (stat.trend !== null && stat.trend < 0) tips.push(`${name} is cooling this week (${stat.trend} pts). Pair it with something that is moving.`)
  if (stat.month === 0) tips.push(`Nothing in ${name} has traded on the floor this month yet. The first trades will set the reference.`)
  if (offersReceived === 0) tips.push('No offers on this yet. Send a few offers of your own — traders look back at who reached out.')
  return tips
}

/** Real platform counts from actual timestamps: completed offers, Clear-Out lot swaps and Drop swaps; traders by join time. */
export function getPlatformCounts(now = Date.now()): PlatformCounts {
  const trades: { at: number; ids: string[] }[] = []
  for (const o of state.offers.values()) if (o.status === 'accepted' && o.completedAt) trades.push({ at: o.completedAt, ids: [o.fromId, o.toId] })
  for (const l of state.lots.values()) if (l.completedAt) trades.push({ at: l.completedAt, ids: [l.ownerId, l.takerId] })
  for (const d of state.drops.values()) for (const e of d.edges) if (e.doneAt) trades.push({ at: e.doneAt, ids: [e.fromId, e.toId] })
  return { ...platformCounts(
    {
      traders: [...state.traders.values()].map((t) => ({ id: t.id, joinedAt: t.joinedAt, verified: !!t.verified, business: accountTypeOf(t.kind) === 'business' })),
      items: [...state.items.values()].map((i) => ({ ownerId: i.ownerId, at: i.createdAt })),
      offers: [...state.offers.values()].map((o) => ({ fromId: o.fromId, at: o.createdAt })),
      trades,
    },
    now,
  ), safeHandoffs: safeHandoffCounts(), ...foundingStats() }
}

export function getFloor(viewerId: string | null): FloorPayload {
  retireStoopDrops()
  tickDrops()
  tickQueues()
  const now = Date.now()
  const viewer = viewerId ? state.traders.get(viewerId) ?? null : null
  const categories = computeCategoryStats(now)
  const micros = computeMicroStats(now)
  const statFor = (c: CategoryId) => categories.find((s) => s.category === c)!
  const microFor = (m: MicroId) => micros.find((s) => s.micro === m)!
  const offersByItem = new Map<string, number>()
  for (const o of state.offers.values()) offersByItem.set(o.toItemId, (offersByItem.get(o.toItemId) ?? 0) + 1)

  const tagFor = (item: Item, withCoaching = false): ItemTag => {
    const owner = state.traders.get(item.ownerId)!
    const hood = getNeighborhood(owner.neighborhood)!
    const cat = getCategory(item.category)!
    const stat = statFor(item.category)
    const offersReceived = offersByItem.get(item.id) ?? 0
    return {
      id: item.id,
      title: item.title,
      category: item.category,
      micro: item.micro,
      microStat: microFor(item.micro),
      condition: normalizeCondition(item.condition) ?? item.condition,
      valueRef: item.valueRef,
      acquiredFrom: item.acquiredFrom,
      store: item.store,
      story: item.story,
      brand: item.brand ?? null,
      size: item.size ?? null,
      weight: item.weight ?? null,
      fitNotes: item.fitNotes ?? null, ...specTag(item),
      tradeHistory: item.tradeHistory ?? [],
      inDrop: item.heldDropId ? { id: item.heldDropId, title: state.drops.get(item.heldDropId)?.title ?? 'a Drop' } : null,
      createdAt: item.createdAt,
      status: item.status,
      photoId: item.photoId ?? null,
      photoAt: item.photoAt ?? null,
      tagVerification: (() => { const c = tagCheck(item); return c.ok ? { verified: true, label: 'Verified with photo · Matches Digital Product Tag' } : { verified: false, label: 'Not verified · ' + c.reason } })(),
      owner: summarize(owner, now),
      stat,
      offersReceived,
      adjacentPlacesUrl: mapsSearchUrl(`${cat.search} near ${hood.name}, New York, NY`),
      storeUrl: item.store ? mapsSearchUrl(`${item.store} near ${hood.name}, New York, NY`) : null,
      coaching: withCoaching ? coachingFor(item, stat, offersReceived) : undefined,
    }
  }

  const available = [...state.items.values()].filter((i) => i.status === 'available')
  const directory = evenDistribute(
    available.filter((i) => i.ownerId !== viewerId && !i.heldDropId && !isExpired(i.expiresOn) && !heldForFirstLook(i, viewerId, now)),
    now,
  )
    .map((i, order) => ({ i, order, k: foundingKey(state.traders.get(i.ownerId)?.foundingNumber) }))
    .sort((a, b) => a.k - b.k || a.order - b.order)
    .map((x) => tagFor(x.i))

  const online = [...state.traders.values()]
    .filter((t) => t.id !== viewerId && now - t.lastSeen <= ONLINE_WINDOW_MS)
    .map((t) => ({
      trader: summarize(t, now),
      distanceMi: viewer ? Math.round(milesBetween(viewer.neighborhood, t.neighborhood) * 10) / 10 : 0,
      items: directory.filter((i) => i.owner.id === t.id),
    }))
    .sort((a, b) => foundingKey(a.trader.foundingNumber) - foundingKey(b.trader.foundingNumber) || a.distanceMi - b.distanceMi || b.items.length - a.items.length)

  const myItems = viewer
    ? [...state.items.values()]
        .filter((i) => i.ownerId === viewer.id)
        .sort((a, b) => b.createdAt - a.createdAt)
        .map((i) => tagFor(i, true))
    : []

  const offers: OfferView[] = viewer
    ? [...state.offers.values()]
        .filter((o) => o.fromId === viewer.id || o.toId === viewer.id)
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .map((o) => {
          const iAmInitiator = o.fromId === viewer.id
          const myItem = state.items.get(iAmInitiator ? o.fromItemId : o.toItemId)!
          const theirItem = state.items.get(iAmInitiator ? o.toItemId : o.fromItemId)!
          const counterpart = state.traders.get(iAmInitiator ? o.toId : o.fromId)!
          return {
            id: o.id,
            handoff: handoffView(o, viewer, counterpart),
            messages: (o.messages ?? []).map((m) => ({ id: m.id, byMe: m.by === viewer.id, text: m.text, at: m.at })),
            iAmInitiator,
            myTurn: o.status === 'open' && o.turn === viewer.id,
            status: o.status,
            lastAction: o.lastAction,
            lastActorIsMe: o.lastActorId === viewer.id,
            meetAt: o.meetAt,
            myItem: tagFor(myItem),
            theirItem: tagFor(theirItem),
            counterpart: summarize(counterpart, now),
            completedAt: o.completedAt ?? null,
            answeredAt: o.answeredAt ?? o.history[1]?.at ?? null,
            acceptedAt: o.acceptedAt ?? null,
            swap: o.swap ?? null,
            mode: 'meet',
            createdAt: o.createdAt,
            updatedAt: o.updatedAt,
            history: o.history.map((h) => ({
              byMe: h.by === viewer.id,
              action: h.action,
              at: h.at,
              meetAt: h.meetAt,
              itemTitle: h.itemId ? state.items.get(h.itemId)?.title : undefined,
            })),
          }
        })
    : []

  const dayTotal = categories.reduce((s, c) => s + c.day, 0)
  const weekTotal = categories.reduce((s, c) => s + c.week, 0)
  const monthTotal = categories.reduce((s, c) => s + c.month, 0)
  const platform = getPlatformCounts(now)
  const tradesThisWeek = platform.windows.week.trades

  return {
    me: viewer ? summarize(viewer, now) : null,
    profile: viewer ? profileView(viewer, now, (t) => summarize(t, now)) : null,
    online,
    directory,
    myItems,
    offers,
    feed: state.feed.slice(0, 40).map((e) => ({
      ...e,
      actor: { ...e.actor, foundingNumber: (e.actor?.id && state.traders.get(e.actor.id)?.foundingNumber) || null },
      ...(e.counterpart ? { counterpart: { ...e.counterpart, foundingNumber: (e.counterpart.id && state.traders.get(e.counterpart.id)?.foundingNumber) || null } } : {}),
    })),
    stats: { categories, micros, dayTotal, weekTotal, monthTotal, movers: computeMovers(now) },
    counts: {
      tradersOnline: [...state.traders.values()].filter((t) => now - t.lastSeen <= ONLINE_WINDOW_MS).length,
      itemsListed: available.length,
      tradesThisWeek,
    },
    ...wantedBoard(viewerId, now, tagFor),
    ...clearOutBoard(viewerId, now, tagFor),
    ...dropBoard(viewerId, now, tagFor),
    queue: queueBoard(viewerId, now),
    platform,
    founding: foundingStats(),
    spotlight: computeSpotlight(now),
    valueRead: { bands: computeTradeBands(), baselines: computeBaselines(now), timing: computeTiming(), choices: computeChoiceBands(), dropLinks: computeDropLinkStats() },
    serverTime: now,
  }
}

/** Evenzo Spotlight: real completed trades where at least one side is a Founding Trader, newest first. Empty until one completes. */
function computeSpotlight(now: number): SpotlightTrade[] {
  const codes = new Map<string, string>()
  for (const s of state.stamps.values()) if (!codes.has(s.refId)) codes.set(s.refId, s.code)
  const out: SpotlightTrade[] = []
  for (const o of state.offers.values()) {
    if (o.status !== 'accepted' || !o.completedAt) continue
    const a = state.traders.get(o.fromId)
    const b = state.traders.get(o.toId)
    const fi = state.items.get(o.fromItemId)
    const ti = state.items.get(o.toItemId)
    if (!a || !b || !fi || !ti || (!a.foundingNumber && !b.foundingNumber)) continue
    const spot = o.handoff?.spotId ? getSafeSpot(o.handoff.spotId) : undefined
    out.push({
      id: o.id, kind: 'offer', code: codes.get('o' + o.id.slice(0, 8)) ?? null, completedAt: o.completedAt,
      areaName: spot ? areaNameOf(spot.area) : getNeighborhood(a.neighborhood)?.name ?? '',
      a: { trader: summarize(a, now), gave: fi.title }, b: { trader: summarize(b, now), gave: ti.title },
    })
  }
  for (const l of state.lots.values()) {
    if (l.status !== 'accepted' || !l.completedAt) continue
    const a = state.traders.get(l.takerId)
    const b = state.traders.get(l.ownerId)
    const c = state.clearouts.get(l.clearOutId)
    if (!a || !b || !c || (!a.foundingNumber && !b.foundingNumber)) continue
    const n = l.takerItemIds.length
    out.push({
      id: l.id, kind: 'lot', code: codes.get('l' + l.id.slice(0, 8)) ?? null, completedAt: l.completedAt, areaName: getNeighborhood(a.neighborhood)?.name ?? '',
      a: { trader: summarize(a, now), gave: n + ' piece' + (n === 1 ? '' : 's') }, b: { trader: summarize(b, now), gave: 'the whole lot: ' + c.title },
    })
  }
  return out.sort((x, y) => y.completedAt - x.completedAt).slice(0, 5)
}

function wantedBoard(viewerId: string | null, now: number, tagFor: (i: Item, c?: boolean) => ItemTag) {
  const viewer = viewerId ? state.traders.get(viewerId) ?? null : null
  const view = (w: Want): WantView => {
    const t = state.traders.get(w.traderId)!
    const live = w.matches
      .map((m) => ({ m, item: state.items.get(m.itemId) }))
      .filter((x) => x.item && x.item.status === 'available')
    return {
      id: w.id,
      title: w.title,
      category: w.category,
      micro: w.micro,
      neighborhood: w.neighborhood,
      createdAt: w.createdAt,
      trader: summarize(t, now),
      distanceMi: viewer ? Math.round(milesBetween(viewer.neighborhood, w.neighborhood) * 10) / 10 : 0,
      mine: w.traderId === viewerId,
      matches: live.map((x) => ({ item: tagFor(x.item!), at: x.m.at, offered: x.m.offered })),
      firstLook: w.matches.some((m) => !!m.lookUntil && m.lookUntil > now && !m.offered),
      priority: !!viewer && w.traderId !== viewer.id && priorityOn && [...state.items.values()].some((i) => i.ownerId === viewer.id && i.status === 'available' && !i.heldDropId && wantMatchesItem(w, i)),
    }
  }
  const vt = viewer ? consistencyOf(viewer.id).tier : null
  const priorityOn = vt !== null && TIER_ORDER.indexOf(vt) >= TIER_ORDER.indexOf('steady')
  const open = [...state.wants.values()].filter((w) => w.status === 'open').sort((a, b) => b.createdAt - a.createdAt)
  const wants = open.map(view).sort((a, b) => Number(b.priority) - Number(a.priority))
  const myWants = wants.filter((w) => w.mine)
  // Items I hold that someone else wants — seen before I ever think of tossing them.
  const wantedFromMe = viewerId
    ? [...state.items.values()]
        .filter((i) => i.ownerId === viewerId && i.status === 'available')
        .map((i) => ({ item: tagFor(i), wants: open.filter((w) => w.traderId !== viewerId && wantMatchesItem(w, i)).map(view) }))
        .filter((x) => x.wants.length > 0)
    : []
  return { wants, myWants, wantedFromMe }
}

/** Real pairings: for completed swaps where one side was in this micro category, what the other side was. */
export function pairsFor(micro: MicroId) {
  const out = new Map<string, number>()
  for (const o of state.offers.values()) {
    if (o.status !== 'accepted' || !o.completedAt) continue
    const a = state.items.get(o.fromItemId)
    const b = state.items.get(o.toItemId)
    if (!a || !b) continue
    if (a.micro === micro) out.set(b.micro, (out.get(b.micro) ?? 0) + 1)
    if (b.micro === micro) out.set(a.micro, (out.get(a.micro) ?? 0) + 1)
  }
  return [...out.entries()].sort((x, y) => y[1] - x[1])
}

function clearOutBoard(viewerId: string | null, now: number, tagFor: (i: Item, c?: boolean) => ItemTag) {
  const viewer = viewerId ? state.traders.get(viewerId) ?? null : null
  const views: ClearOutView[] = [...state.clearouts.values()].map((c) => {
    const owner = state.traders.get(c.ownerId)!
    const pieces = [...state.items.values()].filter((i) => i.clearOutId === c.id).sort((a, b) => a.createdAt - b.createdAt)
    const traded = pieces.filter((i) => i.status === 'traded').length
    const openLot = [...state.lots.values()].find((l) => l.clearOutId === c.id && l.status === 'open')
    return {
      id: c.id,
      title: c.title,
      note: c.note,
      deadline: c.deadline,
      createdAt: c.createdAt,
      status: c.status,
      completedAt: c.completedAt,
      owner: summarize(owner, now),
      mine: c.ownerId === viewerId,
      distanceMi: viewer ? Math.round(milesBetween(viewer.neighborhood, owner.neighborhood) * 10) / 10 : 0,
      pieces: pieces.map((i) => tagFor(i)),
      total: pieces.length,
      traded,
      hasOpenLotOffer: !!openLot,
    }
  })
  // Deadline clear-outs first (soonest deadline), then newest. Within that, your neighborhood first.
  views.sort((a, b) => {
    if (a.status !== b.status) return a.status === 'open' ? -1 : 1
    const ad = a.deadline ? new Date(a.deadline).getTime() : Infinity
    const bd = b.deadline ? new Date(b.deadline).getTime() : Infinity
    if (ad !== bd) return ad - bd
    return b.createdAt - a.createdAt
  })
  const lots: LotView[] = viewer
    ? [...state.lots.values()]
        .filter((l) => l.takerId === viewer.id || l.ownerId === viewer.id)
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .map((l) => {
          const iAmOwner = l.ownerId === viewer.id
          const c = state.clearouts.get(l.clearOutId)
          const pieces = l.pieceIds.map((id) => state.items.get(id)).filter((x): x is Item => !!x)
          const takerItems = l.takerItemIds.map((id) => state.items.get(id)).filter((x): x is Item => !!x)
          const lotValue = pieces.reduce((s, p) => s + p.valueRef, 0)
          const takerValue = takerItems.reduce((s, p) => s + p.valueRef, 0)
          return {
            id: l.id,
            clearOutId: l.clearOutId,
            clearOutTitle: c?.title ?? 'Clear-out',
            iAmOwner,
            counterpart: summarize(state.traders.get(iAmOwner ? l.takerId : l.ownerId)!, now),
            pieces: pieces.map((p) => tagFor(p)),
            takerItems: takerItems.map((p) => tagFor(p)),
            lotValue,
            takerValue,
            status: l.status,
            meetAt: l.meetAt,
            completedAt: l.completedAt,
            myPhoto: (iAmOwner ? l.swap.owner : l.swap.taker) ?? null,
            theirPhoto: (iAmOwner ? l.swap.taker : l.swap.owner) ?? null,
            createdAt: l.createdAt,
            updatedAt: l.updatedAt,
          }
        })
    : []
  const completed = [...state.clearouts.values()].filter((c) => c.status === 'complete')
  return {
    clearouts: views,
    lots,
    clearoutStats: {
      completed: completed.length,
      piecesTraded: [...state.items.values()].filter((i) => i.clearOutId && i.status === 'traded').length,
    },
  }
}


// ---------- Drops & Sample-Sale Drops ----------
// A Drop is a scheduled trading event: you enter with one piece (its fresh-photo Digital Product Tag attached), and when it
// opens Beck runs a value- and fit-balanced chain across distinct traders. Nothing is bought or sold — entry is a trade.
interface DropEntry { traderId: string; itemId: string; enteredAt: number; mySize: string; status: 'in' | 'passed' | 'stalled' }
interface DropLink {
  traderId: string
  giveItemId: string
  toId: string
  getItemId: string
  fromId: string
  balance: number
  fit: { status: 'match' | 'mismatch' | 'unknown' | 'na'; text: string }
  acceptedAt: number | null
  changed: boolean
  doneAt?: number
}
interface DropEdge { itemId: string; fromId: string; toId: string; photo?: SwapSide; doneAt?: number }
interface DropRecord {
  chainLength: number
  completedLinks: number
  moved: { itemId: string; pieceTitle: string; fromId: string; toId: string; fromName: string; toName: string }[]
  rolled: { itemId: string; pieceTitle: string; ownerId: string; ownerName: string; why: string }[]
  note: string
}
interface Drop {
  id: string
  hostId: string
  title: string
  type: 'sample-sale' | 'drop'
  category: CategoryId | 'any'
  neighborhood: NeighborhoodId | 'floor'
  opensAt: number
  instant: boolean
  note: string
  createdAt: number
  status: 'upcoming' | 'open' | 'closed'
  entries: DropEntry[]
  phase: 'accepting' | 'handoff' | null
  acceptBy: number | null
  handoffBy: number | null
  chainRun: number
  links: DropLink[]
  edges: DropEdge[]
  reroutes: { at: number; text: string }[]
  openedAt: number | null
  closedAt: number | null
  record: DropRecord | null
}

const acceptWindowMs = () => Number(process.env.EVENZO_DROP_ACCEPT_MS) || 30 * 60_000
const handoffWindowMs = () => Number(process.env.EVENZO_DROP_HANDOFF_MS) || 12 * 60 * 60_000

const dropCat = (d: Drop): CategoryId => (d.category === 'any' ? 'other' : d.category)
const activeEntries = (d: Drop) => d.entries.filter((e) => e.status === 'in')
const sizeKey = (s: string | undefined | null) => (s ?? '').toLowerCase().replace(/[^a-z0-9.]/g, '')

function releaseHold(d: Drop, itemId: string) {
  const it = state.items.get(itemId)
  if (it && it.heldDropId === d.id) it.heldDropId = undefined
}

function closeOpenOffersOn(itemId: string, now: number) {
  for (const o of state.offers.values()) {
    if (o.status === 'open' && (o.fromItemId === itemId || o.toItemId === itemId)) {
      o.status = 'declined'
      o.closedBySystem = true
      o.lastAction = 'declined'
      o.updatedAt = now
    }
  }
}

function fitFor(d: Drop, receiver: DropEntry, piece: Item): DropLink['fit'] {
  if (d.type !== 'sample-sale') return { status: 'na', text: 'Balanced on value.' }
  const want = receiver.mySize
  const have = piece.size ?? ''
  const notes = piece.fitNotes ? ' Fit notes: ' + piece.fitNotes : ''
  if (!want || !have) {
    return { status: 'unknown', text: (!have ? 'The owner did not list a size.' : 'You did not give Beck your size.') + ' Read the fit notes before you accept.' + notes }
  }
  if (sizeKey(want) === sizeKey(have) || sizeKey(have).includes(sizeKey(want)) || sizeKey(want).includes(sizeKey(have))) {
    return { status: 'match', text: 'Fits: size ' + have + ' matches the size you gave (' + want + ').' + notes }
  }
  return { status: 'mismatch', text: 'Heads up: this is size ' + have + ' and you told Beck you are ' + want + '. Read the fit notes — pass if it will not fit.' + notes }
}

/** Beck: one cycle through distinct traders — each trader gives to the next and gets from the previous — with value balanced link by link and fit checked. */
function planCycle(d: Drop, entries: DropEntry[]): DropEntry[] {
  const item = (e: DropEntry) => state.items.get(e.itemId)!
  const val = (e: DropEntry) => item(e).valueRef
  const sorted = [...entries].sort((a, b) => val(a) - val(b) || a.enteredAt - b.enteredAt)
  let order = [...sorted.filter((_, i) => i % 2 === 0), ...sorted.filter((_, i) => i % 2 === 1).reverse()]
  const n = order.length
  const cost = (o: DropEntry[]) => {
    let c = 0
    for (let i = 0; i < n; i++) {
      const r = o[i]
      const g = o[(i - 1 + n) % n]
      const a = val(r)
      const b = val(g)
      c += Math.abs(a - b) / Math.max(a, b)
      const fit = fitFor(d, r, item(g)).status
      c += fit === 'mismatch' ? 1 : fit === 'unknown' ? 0.05 : 0
    }
    return c
  }
  let best = cost(order)
  for (let pass = 0; pass < 50; pass++) {
    let improved = false
    const rev = [...order].reverse()
    const rc = cost(rev)
    if (rc < best - 1e-9) { order = rev; best = rc; improved = true }
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const t = [...order]
        ;[t[i], t[j]] = [t[j], t[i]]
        const c = cost(t)
        if (c < best - 1e-9) { order = t; best = c; improved = true }
      }
    }
    if (!improved) break
  }
  return order
}

/** First entry into every Drop: Founding Traders (#1..#50) slot ahead of non-founding traders; then the order people entered. */
function orderDropEntries(d: Drop) {
  const k = (e: DropEntry) => foundingKey(state.traders.get(e.traderId)?.foundingNumber)
  d.entries.sort((a, b) => k(a) - k(b) || a.enteredAt - b.enteredAt)
}

function nameOf(id: string) {
  return state.traders.get(id)?.name ?? 'A trader'
}

function startHandoff(d: Drop, now: number) {
  d.phase = 'handoff'
  d.acceptBy = null
  d.handoffBy = now + handoffWindowMs()
  d.edges = d.links.map((l) => ({ itemId: l.giveItemId, fromId: l.traderId, toId: l.toId }))
  const host = state.traders.get(d.hostId)
  if (host) pushFeed({ kind: 'accepted', actor: party(host), item: { title: 'Drop locked in: ' + d.title + ' — every link accepted', category: dropCat(d) } })
}

/** Beck runs (or re-runs) the chain over everyone still in. Accepts carry over for links that did not change. */
function routeChain(d: Drop, now: number, why?: string) {
  const active = activeEntries(d)
  if (active.length < 2) {
    closeDrop(d, now, active.length ? 'Not enough traders were left to run a chain — every piece rolled back to its owner.' : 'Nobody was left in the drop.')
    return
  }
  const order = planCycle(d, active)
  const n = order.length
  const prev = d.links
  d.links = order.map((e, i) => {
    const to = order[(i + 1) % n]
    const from = order[(i - 1 + n) % n]
    const give = state.items.get(e.itemId)!
    const get = state.items.get(from.itemId)!
    const old = prev.find((l) => l.traderId === e.traderId)
    const same = !!old && old.toId === to.traderId && old.fromId === from.traderId && old.giveItemId === e.itemId && old.getItemId === from.itemId
    return {
      traderId: e.traderId,
      giveItemId: e.itemId,
      toId: to.traderId,
      getItemId: from.itemId,
      fromId: from.traderId,
      balance: Math.round((Math.min(give.valueRef, get.valueRef) / Math.max(give.valueRef, get.valueRef)) * 100),
      fit: fitFor(d, e, get),
      acceptedAt: same ? old!.acceptedAt : null,
      changed: !!old && !same,
    }
  })
  const first = d.chainRun === 0
  d.chainRun += 1
  d.status = 'open'
  d.openedAt ??= now
  d.phase = 'accepting'
  d.acceptBy = now + acceptWindowMs()
  d.edges = []
  if (why) d.reroutes.push({ at: now, text: why })
  const host = state.traders.get(d.hostId)
  if (first && host) pushFeed({ kind: 'listed', actor: party(host), item: { title: 'Drop opened: ' + d.title + ' — the chain is running (' + n + ' traders)', category: dropCat(d) } })
  if (d.links.every((l) => l.acceptedAt)) startHandoff(d, now)
}

function closeDrop(d: Drop, now: number, note: string) {
  const movedEdges = d.edges.filter((e) => e.doneAt)
  const moved: DropRecord['moved'] = movedEdges.map((e) => ({
    itemId: e.itemId,
    pieceTitle: state.items.get(e.itemId)?.title ?? 'A piece',
    fromId: e.fromId,
    toId: e.toId,
    fromName: nameOf(e.fromId),
    toName: nameOf(e.toId),
  }))
  const rolled: DropRecord['rolled'] = []
  for (const e of d.entries) {
    releaseHold(d, e.itemId)
    if (movedEdges.some((m) => m.itemId === e.itemId)) continue
    const it = state.items.get(e.itemId)
    rolled.push({
      itemId: e.itemId,
      pieceTitle: it?.title ?? 'A piece',
      ownerId: e.traderId,
      ownerName: nameOf(e.traderId),
      why: e.status === 'passed' ? 'Passed on their link' : e.status === 'stalled' ? 'Stalled — no accept in time' : d.chainRun === 0 ? 'The chain never ran' : 'The handoff did not finish',
    })
  }
  const completedLinks = d.links.filter((l) => !!l.doneAt).length
  d.record = { chainLength: d.links.length, completedLinks, moved, rolled, note }
  d.status = 'closed'
  d.phase = null
  d.acceptBy = null
  d.handoffBy = null
  d.closedAt = now
  const host = state.traders.get(d.hostId)
  if (host && moved.length) {
    pushFeed({ kind: 'completed', actor: party(host), item: { title: 'Drop closed: ' + d.title + ' — ' + moved.length + ' piece' + (moved.length === 1 ? '' : 's') + ' moved in a ' + d.links.length + '-link chain', category: dropCat(d) } })
  }
}

function finishEdge(d: Drop, edge: DropEdge, now: number) {
  const item = state.items.get(edge.itemId)!
  const giver = state.traders.get(edge.fromId)!
  const taker = state.traders.get(edge.toId)!
  edge.doneAt = now
  item.ownerId = edge.toId
  item.heldDropId = undefined
  item.clearOutId = undefined
  item.acquiredFrom = 'Received in ' + d.title
  ;(item.tradeHistory ??= []).push({ at: now, via: 'drop', dropTitle: d.title, from: giver.name, to: taker.name })
  closeOpenOffersOn(item.id, now)
  pushFeed({ kind: 'completed', actor: party(giver), counterpart: party(taker), item: { title: item.title, category: item.category } })
  for (const tid of [edge.fromId, edge.toId]) {
    const link = d.links.find((l) => l.traderId === tid)
    const out = d.edges.find((e) => e.fromId === tid)
    const inn = d.edges.find((e) => e.toId === tid)
    if (link && !link.doneAt && out?.doneAt && inn?.doneAt) {
      link.doneAt = now
      const t = state.traders.get(tid)
      if (t) t.completedTrades = (t.completedTrades ?? 0) + 1
      stampDropLink(d, tid, now)
    }
  }
  if (d.edges.every((e) => e.doneAt)) closeDrop(d, now, 'Every link in the chain completed.')
}

export function tickDrops() {
  const now = Date.now()
  let changed = false
  for (const d of state.drops.values()) {
    if (d.status === 'closed') continue
    if (d.status === 'upcoming') {
      if (now >= d.opensAt && activeEntries(d).length >= 2) { routeChain(d, now); changed = true }
    } else if (d.phase === 'accepting' && d.acceptBy && now > d.acceptBy) {
      const slow = d.links.filter((l) => !l.acceptedAt).map((l) => l.traderId)
      if (!slow.length) startHandoff(d, now)
      else {
        for (const e of d.entries) if (e.status === 'in' && slow.includes(e.traderId)) { e.status = 'stalled'; releaseHold(d, e.itemId) }
        routeChain(d, now, slow.map(nameOf).join(' and ') + " did not accept in time, so Beck rerouted the chain around them to the next best matching pieces.")
      }
      changed = true
    } else if (d.phase === 'handoff' && d.handoffBy && now > d.handoffBy) {
      closeDrop(d, now, 'The handoff window ended — unfinished handoffs rolled back.')
      changed = true
    }
  }
  if (changed) save()
}

export function addDrop(traderId: string, input: Record<string, unknown>) {
  const me = requireVerified(state.traders.get(traderId))
  tickDrops()
  const title = cleanText(input.title, 'Drop name', 60, true)
  const type: Drop['type'] = input.type === 'drop' ? 'drop' : 'sample-sale'
  let category: Drop['category'] = type === 'sample-sale' ? 'clothing' : 'any'
  if (input.category !== undefined && input.category !== '') {
    if (input.category === 'any' || isCategoryId(input.category)) category = input.category as Drop['category']
    else throw new FloorError('Unknown category')
  }
  const neighborhood: Drop['neighborhood'] = input.neighborhood === 'floor' ? 'floor' : isNeighborhoodId(input.neighborhood) ? input.neighborhood : me.neighborhood
  const now = Date.now()
  const instant = input.instant === true
  let opensAt = now
  if (!instant) {
    const ms = typeof input.opensAt === 'string' ? new Date(input.opensAt).getTime() : NaN
    if (Number.isNaN(ms)) throw new FloorError('Pick when the drop opens')
    if (ms < now - 60_000) throw new FloorError('The opening time has to be in the future')
    if (ms > now + 60 * DAY_MS) throw new FloorError('The opening time has to be within 60 days')
    opensAt = Math.max(ms, now)
  }
  const mine = [...state.drops.values()].filter((d) => d.hostId === traderId && d.status !== 'closed')
  if (mine.length >= 10) throw new FloorError('You can host up to 10 drops at a time')
  const d: Drop = {
    id: randomUUID(), hostId: traderId, title, type, category, neighborhood, opensAt, instant,
    note: cleanText(input.note, 'Host note', 200), createdAt: now, status: 'upcoming', entries: [],
    phase: null, acceptBy: null, handoffBy: null, chainRun: 0, links: [], edges: [], reroutes: [],
    openedAt: null, closedAt: null, record: null,
  }
  state.drops.set(d.id, d)
  save()
  pushFeed({ kind: 'listed', actor: party(me), item: { title: (type === 'sample-sale' ? 'Sample-Sale Drop: ' : 'Drop: ') + title, category: dropCat(d) } })
  return { id: d.id }
}

export function actOnDrop(traderId: string, dropId: string, input: Record<string, unknown>) {
  const me = requireVerified(state.traders.get(traderId))
  tickDrops()
  const d = state.drops.get(dropId)
  if (!d) throw new FloorError('Drop not found', 404)
  const now = Date.now()
  const action = input.action
  const entry = d.entries.find((e) => e.traderId === traderId && e.status === 'in')
  const link = d.links.find((l) => l.traderId === traderId)

  if (action === 'enter') {
    if (d.status !== 'upcoming') throw new FloorError('The chain is already running — entry is closed for this drop. Roll your piece into the next one.', 409)
    if (d.entries.some((e) => e.traderId === traderId)) throw new FloorError('You are already in this drop', 409)
    let item: Item | undefined
    if (typeof input.itemId === 'string' && input.itemId) {
      item = state.items.get(input.itemId)
      if (!item || item.ownerId !== traderId) throw new FloorError('Pick one of your own pieces', 404)
      if (item.status !== 'available') throw new FloorError('That piece has already traded', 409)
      if (item.heldDropId) throw new FloorError('That piece is already entered in a drop', 409)
      if (inOpenLot(item.id)) throw new FloorError('That piece is held in a whole-lot offer', 409)
      if (!item.photoId) throw new FloorError('That piece has no fresh-photo Product Tag yet')
    } else if (input.piece && typeof input.piece === 'object' && !Array.isArray(input.piece)) {
      const p = input.piece as Record<string, unknown>
      const placed = addItem(traderId, { condition: 'Lightly Used', ...p, category: d.category === 'any' ? undefined : d.category })
      item = state.items.get(placed.id)!
    } else {
      throw new FloorError('No piece, no entry — enter with one of your own items, with its fresh-photo Digital Product Tag')
    }
    if (d.type === 'drop' && d.category !== 'any' && item.category !== d.category) {
      throw new FloorError('This drop is themed ' + (getCategory(d.category)?.name ?? d.category) + ' — enter a piece from that category')
    }
    d.entries.push({ traderId, itemId: item.id, enteredAt: now, mySize: cleanText(input.mySize, 'Your size', 40), status: 'in' })
    orderDropEntries(d)
    item.heldDropId = d.id
    closeOpenOffersOn(item.id, now)
    if (now >= d.opensAt && activeEntries(d).length >= 2) routeChain(d, now)
  } else if (action === 'withdraw') {
    if (d.status !== 'upcoming') throw new FloorError('The chain is running — use Pass on your link instead', 409)
    const idx = d.entries.findIndex((e) => e.traderId === traderId)
    if (idx < 0) throw new FloorError('You are not in this drop', 404)
    releaseHold(d, d.entries[idx].itemId)
    d.entries.splice(idx, 1)
  } else if (action === 'open_now') {
    if (d.hostId !== traderId) throw new FloorError('Only the host opens the drop', 403)
    if (d.status !== 'upcoming') throw new FloorError('This drop is already open', 409)
    if (activeEntries(d).length < 2) throw new FloorError('At least two traders have to enter before the chain can run', 409)
    d.opensAt = Math.min(d.opensAt, now)
    routeChain(d, now)
  } else if (action === 'close') {
    if (d.hostId !== traderId) throw new FloorError('Only the host closes the drop', 403)
    if (d.status === 'closed') throw new FloorError('This drop is already closed', 409)
    closeDrop(d, now, d.status === 'upcoming' ? 'The host called this drop off before it opened — every piece is back on its owner’s floor list.' : 'The host closed the drop.')
  } else if (action === 'pass') {
    if (d.status === 'upcoming') throw new FloorError('Use Withdraw before the drop opens', 409)
    if (d.status !== 'open' || !entry || !link) throw new FloorError('You have no live link in this drop', 409)
    if (d.phase !== 'accepting') throw new FloorError('The chain is locked and in handoff — finish your handoffs, or ask the host to close the drop', 409)
    entry.status = 'passed'
    releaseHold(d, entry.itemId)
    routeChain(d, now, me.name + ' passed on their link, so Beck rerouted the chain to the next best matching pieces.')
  } else if (action === 'accept') {
    if (d.status !== 'open' || d.phase !== 'accepting' || !link) throw new FloorError('You have no link waiting on you in this drop', 409)
    if (link.acceptedAt) throw new FloorError('You already accepted your link', 409)
    link.acceptedAt = now
    if (d.links.every((l) => l.acceptedAt)) startHandoff(d, now)
  } else if (action === 'handoff_photo' || action === 'handoff_confirm') {
    if (d.status !== 'open' || d.phase !== 'handoff') throw new FloorError('This drop is not in handoff', 409)
    const itemId = typeof input.itemId === 'string' ? input.itemId : ''
    const edge = d.edges.find((e) => e.itemId === itemId)
    if (!edge) throw new FloorError('That piece is not part of this chain')
    if (edge.doneAt) throw new FloorError('That handoff is already done', 409)
    const item = state.items.get(itemId)!
    if (action === 'handoff_photo') {
      if (edge.fromId !== traderId) throw new FloorError('Only the person handing a piece over photographs it')
      const ph = takeFreshPhoto(traderId, input.photoId, 'swap')
      const listing = item.photoId ? state.photos.get(item.photoId) : undefined
      edge.photo = { photoId: ph.id, score: listing ? similarity(listing.fp, ph.fp) : 0, at: now, confirmed: false }
    } else {
      if (edge.toId !== traderId) throw new FloorError('The person receiving the piece confirms it')
      if (!edge.photo) throw new FloorError('Waiting on the fresh handoff photo of this piece')
      if (edge.photo.score < MATCH_THRESHOLD && input.override !== true) {
        throw new FloorError('The handoff photo only matches the listing photo ' + edge.photo.score + '%. Check the piece in front of you — confirm only if it is the same piece.', 409)
      }
      edge.photo.confirmed = true
      edge.photo.confirmedAt = now
      finishEdge(d, edge, now)
    }
  } else {
    throw new FloorError('Unknown action')
  }
  save()
}

function dropBoard(viewerId: string | null, now: number, tagFor: (i: Item, c?: boolean) => ItemTag) {
  const nextFor = (d: Drop) =>
    [...state.drops.values()]
      .filter((x) => x.id !== d.id && x.status === 'upcoming' && x.type === d.type && (!viewerId || !x.entries.some((e) => e.traderId === viewerId)))
      .sort((a, b) => a.opensAt - b.opensAt)[0] ?? null
  const views: DropView[] = []
  for (const d of state.drops.values()) {
    const involved = !!viewerId && (d.hostId === viewerId || d.entries.some((e) => e.traderId === viewerId))
    if (d.status === 'closed' && !involved && now - (d.closedAt ?? 0) > 14 * DAY_MS) continue
    const host = state.traders.get(d.hostId)
    if (!host) continue
    const entryViews: DropEntryView[] = [...d.entries]
      .sort((a, b) => foundingKey(state.traders.get(a.traderId)?.foundingNumber) - foundingKey(state.traders.get(b.traderId)?.foundingNumber) || a.enteredAt - b.enteredAt)
      .map((e, i) => ({ e, i, t: state.traders.get(e.traderId), item: state.items.get(e.itemId) }))
      .filter((x) => x.t && x.item)
      .map((x) => ({
        place: x.i + 1,
        enteredAt: x.e.enteredAt,
        trader: summarize(x.t!, now),
        item: tagFor(x.item!),
        mySize: x.e.mySize,
        status: x.e.status,
        mine: x.e.traderId === viewerId,
      }))
    const myEntry = entryViews.find((e) => e.mine) ?? null
    const edgeView = (e: DropEdge | undefined): DropEdgeView | null =>
      e
        ? {
            itemId: e.itemId,
            itemTitle: state.items.get(e.itemId)?.title ?? 'A piece',
            giver: summarize(state.traders.get(e.fromId)!, now),
            receiver: summarize(state.traders.get(e.toId)!, now),
            photoId: e.photo?.photoId ?? null,
            score: e.photo?.score ?? null,
            confirmed: !!e.photo?.confirmed,
            done: !!e.doneAt,
            iGive: e.fromId === viewerId,
          }
        : null
    let myLink: DropLinkView | null = null
    const l = viewerId ? d.links.find((x) => x.traderId === viewerId) : undefined
    if (l && d.status === 'open') {
      myLink = {
        give: tagFor(state.items.get(l.giveItemId)!),
        to: summarize(state.traders.get(l.toId)!, now),
        get: tagFor(state.items.get(l.getItemId)!),
        from: summarize(state.traders.get(l.fromId)!, now),
        balance: l.balance,
        fit: l.fit,
        accepted: !!l.acceptedAt,
        changed: l.changed,
        outEdge: edgeView(d.edges.find((e) => e.fromId === viewerId)),
        inEdge: edgeView(d.edges.find((e) => e.toId === viewerId)),
      }
    }
    const next = d.status === 'closed' ? nextFor(d) : null
    let record: DropRecordView | null = null
    if (d.record && (involved || d.status === 'closed')) {
      record = {
        chainLength: d.record.chainLength,
        completedLinks: d.record.completedLinks,
        moved: d.record.moved.map((m) => ({ pieceTitle: m.pieceTitle, fromName: m.fromName, toName: m.toName, mineGave: m.fromId === viewerId, mineGot: m.toId === viewerId })),
        rolled: d.record.rolled.map((r) => {
          const it = state.items.get(r.itemId)
          return {
            itemId: r.itemId,
            pieceTitle: r.pieceTitle,
            ownerName: r.ownerName,
            why: r.why,
            mine: r.ownerId === viewerId,
            canRoll: r.ownerId === viewerId && !!next && !!it && it.ownerId === viewerId && it.status === 'available' && !it.heldDropId,
          }
        }),
        note: d.record.note,
      }
    }
    const chain: DropView['chain'] =
      involved && d.status === 'open'
        ? d.links.map((x) => ({
            trader: summarize(state.traders.get(x.traderId)!, now),
            give: state.items.get(x.giveItemId)?.title ?? '',
            get: state.items.get(x.getItemId)?.title ?? '',
            accepted: !!x.acceptedAt,
            handoffDone: !!x.doneAt,
          }))
        : []
    views.push({
      id: d.id,
      title: d.title,
      type: d.type,
      category: d.category,
      neighborhood: d.neighborhood,
      opensAt: d.opensAt,
      instant: d.instant,
      note: d.note,
      createdAt: d.createdAt,
      status: d.status,
      due: d.status === 'upcoming' && now >= d.opensAt,
      host: summarize(host, now),
      hostIsMe: d.hostId === viewerId,
      entries: entryViews,
      myEntry,
      canOpenNow: d.hostId === viewerId && d.status === 'upcoming' && activeEntries(d).length >= 2,
      phase: d.phase,
      acceptBy: d.acceptBy,
      handoffBy: d.handoffBy,
      chainRun: d.chainRun,
      chainLength: d.links.length,
      reroutes: d.reroutes,
      chain,
      myLink,
      record,
      closedAt: d.closedAt,
      nextDrop: next ? { id: next.id, title: next.title, opensAt: next.opensAt } : null,
    })
  }
  const rank = (v: DropView) => (v.myLink ? 0 : v.status === 'open' ? 1 : v.status === 'upcoming' ? 2 : 3)
  views.sort((a, b) => rank(a) - rank(b) || (a.status === 'closed' ? (b.closedAt ?? 0) - (a.closedAt ?? 0) : a.opensAt - b.opensAt))
  const closed = [...state.drops.values()].filter((x) => x.status === 'closed')
  return {
    drops: views,
    dropStats: { closed: closed.length, piecesMoved: closed.reduce((s, x) => s + (x.record?.moved.length ?? 0), 0) },
  }
}


// ---------- Evenzo Digital Queue ----------
/** Closes tickets whose item or Drop is gone, then auto-advances every line (expired turns pass to the next trader). */
export function tickQueues() {
  const now = Date.now()
  let changed = false
  for (const t of state.queue.values()) {
    if (!isActiveTicket(t)) continue
    let gone = false
    if (t.scope === 'item') {
      const it = state.items.get(t.targetId)
      gone = !it || it.status !== 'available' || !!it.heldDropId
    } else {
      const d = state.drops.get(t.targetId)
      gone = !d || d.status === 'closed'
    }
    if (gone) {
      t.status = 'expired'
      changed = true
    }
  }
  if (advanceQueues(state, now)) changed = true
  for (const t of state.queue.values()) {
    if (!isActiveTicket(t) && !t.endedAt) { t.endedAt = now; changed = true }
  }
  if (changed) save()
}

function ownerOfTarget(t: QueueTicket) {
  return t.scope === 'item' ? state.items.get(t.targetId)?.ownerId : state.drops.get(t.targetId)?.hostId
}

export function joinQueue(traderId: string, input: Record<string, unknown>) {
  requireVerified(state.traders.get(traderId))
  tickQueues()
  const scope = input.scope === 'drop' ? 'drop' : input.scope === 'item' ? 'item' : null
  if (!scope) throw new FloorError('Pick an item or a Drop to queue for')
  const targetId = typeof input.targetId === 'string' ? input.targetId : ''
  let targetTitle = ''
  let area = ''
  if (scope === 'item') {
    const it = state.items.get(targetId)
    if (!it || it.status !== 'available') throw new FloorError('That item is not available any more', 404)
    if (it.heldDropId) throw new FloorError('That item is entered in a Drop — join the Drop’s queue instead')
    if (it.ownerId === traderId) throw new FloorError('That is your own item')
    const owner = state.traders.get(it.ownerId)
    targetTitle = it.title
    area = (owner && getNeighborhood(owner.neighborhood)?.name) || 'Evenzo floor'
  } else {
    const d = state.drops.get(targetId)
    if (!d || d.status === 'closed') throw new FloorError('That Drop is closed', 404)
    if (d.hostId === traderId) throw new FloorError('You are hosting this Drop')
    targetTitle = d.title
    area = d.neighborhood === 'floor' ? 'Evenzo floor' : getNeighborhood(d.neighborhood)?.name ?? 'Evenzo floor'
  }
  if ([...state.queue.values()].some((t) => t.traderId === traderId && t.scope === scope && t.targetId === targetId && isActiveTicket(t))) {
    throw new FloorError('You already have a spot in this queue')
  }
  let offeredItemId: string | undefined
  if (input.offeredItemId !== undefined && input.offeredItemId !== null && input.offeredItemId !== '') {
    const mine = typeof input.offeredItemId === 'string' ? state.items.get(input.offeredItemId) : undefined
    if (!mine || mine.ownerId !== traderId || mine.status !== 'available') throw new FloorError('Pick one of your available items to offer')
    offeredItemId = mine.id
  }
  const now = Date.now()
  const ticket: QueueTicket = {
    id: randomUUID(),
    code: nextCode(state.queue.values(), scope, targetId),
    scope, targetId, targetTitle, area, traderId, offeredItemId,
    priority: scope === 'drop' ? state.traders.get(traderId)?.foundingNumber ?? null : null,
    position: 0, status: 'waiting', slotMinutes: SLOT_MINUTES, joinedAt: now,
  }
  state.queue.set(ticket.id, ticket)
  advanceQueues(state, now)
  save()
  return { id: ticket.id, code: ticket.code }
}

export function actOnQueue(traderId: string, action: string, input: Record<string, unknown>) {
  requireVerified(state.traders.get(traderId))
  tickQueues()
  const t = typeof input.ticketId === 'string' ? state.queue.get(input.ticketId) : undefined
  if (!t) throw new FloorError('That queue spot was not found', 404)
  if (!isActiveTicket(t)) throw new FloorError('That turn is already over')
  const now = Date.now()
  const mineTicket = t.traderId === traderId
  if (action === 'check_in') {
    if (!mineTicket) throw new FloorError('Only the trader in line can check in', 403)
    if (t.status !== 'up_now') throw new FloorError('Check in opens when you are Up Now')
    t.status = 'checked_in'
    t.checkedInAt = now
    t.expiresAt = now + t.slotMinutes * 60_000
  } else if (action === 'complete') {
    if (!mineTicket && ownerOfTarget(t) !== traderId) throw new FloorError('Only the trader, the item owner or the Drop host can complete this turn', 403)
    if (t.status !== 'up_now' && t.status !== 'checked_in') throw new FloorError('Only the Up Now turn can be completed')
    t.status = 'completed'
    t.endedAt = now
  } else if (action === 'leave' || action === 'pass') {
    if (!mineTicket) throw new FloorError('You can only leave your own spot', 403)
    t.status = 'passed'
    t.endedAt = now
  } else {
    throw new FloorError('Unknown queue action')
  }
  advanceQueues(state, now)
  save()
  return { ok: true }
}

function queueBoard(viewerId: string | null, now: number): QueueView {
  const view = (t: QueueTicket, position: number): QueueTicketView => {
    const trader = state.traders.get(t.traderId)!
    const mineTicket = t.traderId === viewerId
    return {
      id: t.id, code: t.code, scope: t.scope, targetId: t.targetId, targetTitle: t.targetTitle, area: t.area,
      trader: summarize(trader, now),
      offeredItemTitle: t.offeredItemId ? state.items.get(t.offeredItemId)?.title ?? null : null,
      position, status: t.status, slotMinutes: t.slotMinutes, joinedAt: t.joinedAt,
      calledAt: t.calledAt ?? null, expiresAt: t.expiresAt ?? null, checkedInAt: t.checkedInAt ?? null,
      mine: mineTicket, waitMinutes: waitMinutes(position, t.slotMinutes),
      canComplete: (t.status === 'up_now' || t.status === 'checked_in') && (mineTicket || (!!viewerId && ownerOfTarget(t) === viewerId)),
    }
  }
  const keys = new Map<string, QueueTicket>()
  for (const t of state.queue.values()) if (isActiveTicket(t) && state.traders.has(t.traderId)) keys.set(queueKey(t.scope, t.targetId), t)
  const lines: QueueLineView[] = []
  for (const first of keys.values()) {
    const line = lineOf(state.queue.values(), first.scope, first.targetId).filter((t) => state.traders.has(t.traderId))
    lines.push({
      scope: first.scope, targetId: first.targetId, targetTitle: first.targetTitle, area: first.area, slotMinutes: first.slotMinutes,
      tickets: line.map((t, i) => view(t, i + 1)),
    })
  }
  const mine = lines.flatMap((l) => l.tickets.filter((t) => t.mine))
  return { lines, mine }
}

export function readQueue(viewerId: string | null) {
  tickQueues()
  return queueBoard(viewerId, Date.now())
}


// ---------- Evenzo Live Pulse ----------
const PULSE_LIMIT = 60

function pulseParty(t: Trader): PulseParty {
  const n = getNeighborhood(t.neighborhood)
  const b = getBorough(n?.borough ?? '')
  return { id: t.id, name: t.name, areaName: n?.name ?? t.neighborhood, boroughId: n?.borough ?? '', boroughName: b?.name ?? '', foundingNumber: t.foundingNumber ?? null }
}

/** A real-time, newest-first activity stream built only from real events: completed trades, listings, drops / clear-outs, and new traders. */
export function getPulse(viewerId: string | null): PulsePayload {
  const events: PulseEvent[] = []
  const viewerT = viewerId ? state.traders.get(viewerId) : undefined
  const viewerP = viewerT ? pulseParty(viewerT) : null
  const boroughs = (...ps: (PulseParty | undefined)[]) => [...new Set(ps.filter(Boolean).map((p) => p!.boroughId).filter(Boolean))]
  for (const o of state.offers.values()) {
    if (o.status !== 'accepted' || !o.completedAt) continue
    const a = state.traders.get(o.fromId)
    const b = state.traders.get(o.toId)
    const fi = state.items.get(o.fromItemId)
    const ti = state.items.get(o.toItemId)
    if (!a || !b || !fi || !ti) continue
    const pa = pulseParty(a)
    const pb = pulseParty(b)
    const spot = o.handoff?.spotId ? getSafeSpot(o.handoff.spotId) : undefined
    const safe = o.handoff?.safetyStatus === 'confirmed_safe'
    const areaName = spot ? areaNameOf(spot.area) : pa.areaName
    events.push({
      id: 'trade-' + o.id, kind: 'trade', at: o.completedAt, atLabel: etLabel(o.completedAt), actor: pa, counterpart: pb,
      itemA: fi.title, itemB: ti.title, areaName, boroughIds: boroughs(pa, pb), safe, spotName: safe ? o.handoff?.spotName : undefined,
      line: `${a.name} just traded ${fi.title} ⇄ ${ti.title} with ${b.name} in ${areaName}`,
    })
  }
  for (const l of state.lots.values()) {
    if (l.status !== 'accepted' || !l.completedAt) continue
    const a = state.traders.get(l.takerId)
    const b = state.traders.get(l.ownerId)
    const c = state.clearouts.get(l.clearOutId)
    if (!a || !b || !c) continue
    const pa = pulseParty(a)
    const pb = pulseParty(b)
    const mine = `${l.takerItemIds.length} piece${l.takerItemIds.length === 1 ? '' : 's'}`
    events.push({
      id: 'lot-' + l.id, kind: 'trade', at: l.completedAt, atLabel: etLabel(l.completedAt), actor: pa, counterpart: pb,
      itemA: mine, itemB: `the whole lot: ${c.title}`, areaName: pa.areaName, boroughIds: boroughs(pa, pb), safe: false,
      line: `${a.name} just traded ${mine} ⇄ the whole lot: ${c.title} with ${b.name} in ${pa.areaName}`,
    })
  }
  for (const i of state.items.values()) {
    if (i.heldDropId || i.clearOutId) continue
    const t = state.traders.get(i.ownerId)
    if (!t) continue
    const p = pulseParty(t)
    const cat = getCategory(i.category)?.name ?? 'Everything Else'
    events.push({
      id: 'item-' + i.id, kind: 'listing', at: i.createdAt, atLabel: etLabel(i.createdAt), actor: p, itemA: i.title, categoryName: cat,
      areaName: p.areaName, boroughIds: boroughs(p), safe: false, line: `${t.name} just listed ${i.title} in ${cat}`,
    })
  }
  const post = (id: string, at: number, owner: string, label: string, title: string) => {
    const t = state.traders.get(owner)
    if (!t) return
    const p = pulseParty(t)
    events.push({ id, kind: 'post', at, atLabel: etLabel(at), actor: p, itemA: title, postLabel: label, areaName: p.areaName, boroughIds: boroughs(p), safe: false, line: `${t.name} just posted ${label}: ${title}` })
  }
  for (const d of state.drops.values()) post('drop-' + d.id, d.createdAt, d.hostId, d.type === 'sample-sale' ? 'Sample-Sale Drop' : 'Drop', d.title)
  for (const c of state.clearouts.values()) post('clearout-' + c.id, c.createdAt, c.ownerId, 'Clear-Out', c.title)
  for (const t of state.traders.values()) {
    const p = pulseParty(t)
    events.push({ id: 'join-' + t.id, kind: 'joined', at: t.joinedAt, atLabel: etLabel(t.joinedAt), actor: p, areaName: p.areaName, boroughIds: boroughs(p), safe: false, line: `${t.name} joined Evenzo in ${p.areaName}` })
  }
  events.sort((x, y) => y.at - x.at)
  return {
    events: events.slice(0, PULSE_LIMIT),
    serverTime: Date.now(),
    viewer: viewerP ? { id: viewerP.id, areaName: viewerP.areaName, boroughId: viewerP.boroughId, boroughName: viewerP.boroughName } : null,
  }
}

// ---------- Trader Suggestions & Same-Day Updates ----------
const SUGGESTIONS_PER_DAY = 5

function suggestionView(x: Suggestion, viewerId: string | null): SuggestionView {
  const a = state.traders.get(x.traderId)
  return {
    id: x.id,
    title: x.title,
    type: x.type,
    typeLabel: SUGGESTION_TYPES.find((t) => t.id === x.type)!.label,
    details: x.details,
    status: x.status,
    statusLabel: SUGGESTION_STATUSES.find((t) => t.id === x.status)!.label,
    authorName: a?.name ?? 'A trader',
    authorAreaName: a ? areaNameOf(a.neighborhood) : '',
    createdAt: x.createdAt,
    createdLabel: etLabel(x.createdAt),
    votes: x.voters.length,
    votedByMe: !!viewerId && x.voters.includes(viewerId),
    mine: !!viewerId && x.traderId === viewerId,
  }
}

export function listSuggestions(viewerId: string | null): SuggestionsPayload {
  const list = [...state.suggestions.values()].sort((a, b) => b.voters.length - a.voters.length || b.createdAt - a.createdAt)
  return { suggestions: list.map((x) => suggestionView(x, viewerId)), serverTime: Date.now(), signedIn: !!viewerId }
}

export function addSuggestion(traderId: string, input: Record<string, unknown>) {
  const t = state.traders.get(traderId)
  if (!t) throw new FloorError('Join the floor first', 401)
  const title = cleanText(input.title, 'Title', 80, true)
  if (title.length < 5) throw new FloorError('Title must be at least 5 characters')
  if (!isSuggestionType(input.type)) throw new FloorError('Pick a type: New Category, App Feature, Safety & Handoffs, Brand / Catalog or Other')
  const details = cleanText(input.details, 'Details', 500, true)
  if (details.length < 10) throw new FloorError('Details must be at least 10 characters')
  if (SUGGESTION_MONEY.test(title) || SUGGESTION_MONEY.test(details)) throw new FloorError(SUGGESTION_TRADE_ONLY)
  const now = Date.now()
  const day = nyDay(now).days
  const today = [...state.suggestions.values()].filter((x) => x.traderId === traderId && nyDay(x.createdAt).days === day).length
  if (today >= SUGGESTIONS_PER_DAY) throw new FloorError(`You can send up to ${SUGGESTIONS_PER_DAY} suggestions a day — upvote one that is already on the board.`, 429)
  const dupe = [...state.suggestions.values()].find((x) => x.traderId === traderId && x.title.toLowerCase() === title.toLowerCase())
  if (dupe) throw new FloorError('You already sent that suggestion')
  const s: Suggestion = { id: randomUUID(), traderId, title, type: input.type, details, status: 'submitted_today', createdAt: now, statusAt: now, voters: [traderId] }
  state.suggestions.set(s.id, s)
  save()
  return suggestionView(s, traderId)
}

/** One vote per trader id: tapping again takes the vote back. */
export function toggleSuggestionVote(traderId: string, input: Record<string, unknown>) {
  if (!state.traders.has(traderId)) throw new FloorError('Join the floor first', 401)
  const s = typeof input.id === 'string' ? state.suggestions.get(input.id) : undefined
  if (!s) throw new FloorError('That suggestion is not on the board', 404)
  const i = s.voters.indexOf(traderId)
  if (i >= 0) s.voters.splice(i, 1)
  else s.voters.push(traderId)
  save()
  return suggestionView(s, traderId)
}

/** Team-only: move a suggestion through Submitted Today → Building Today → Shipped (guarded by EVENZO_ADMIN_KEY at the route). */
export function setSuggestionStatus(input: Record<string, unknown>) {
  const s = typeof input.id === 'string' ? state.suggestions.get(input.id) : undefined
  if (!s) throw new FloorError('That suggestion is not on the board', 404)
  if (!isSuggestionStatus(input.status)) throw new FloorError('Unknown status')
  s.status = input.status
  s.statusAt = Date.now()
  save()
  return suggestionView(s, null)
}

/** Public-safe preview facts for a shared deep link (Open Graph tags + the shared Trade Stamp view). Read-only; null when unknown. */
export function publicShareInfo(kind: string, id: string, microId?: string | null): { title: string; description: string } | null {
  const TAIL = '100% trade-only · $0 cash.'
  if (kind === 'category' || kind === 'micro') {
    const cat = getCategory(id)
    if (!cat) return null
    const mic = kind === 'micro' || microId ? getMicro(microId ?? '') : undefined
    const name = mic && mic.id && cat.micros.some((m) => m.id === mic.id) ? mic.name : cat.name
    return { title: name + ' — trade it on Evenzo', description: 'Swap ' + name + ' with your neighbors across NYC & Long Island on Evenzo. ' + TAIL }
  }
  if (kind === 'listing' || kind === 'tag') {
    const i = state.items.get(id)
    if (!i || i.heldDropId) return null
    const o = state.traders.get(i.ownerId)
    const where = [getCategory(i.category)?.name, getMicro(i.micro)?.name].filter(Boolean).join(' › ')
    return {
      title: (kind === 'tag' ? 'Digital Product Tag · ' : '') + i.title + ' — up for trade on Evenzo',
      description: where + (o ? ' · from ' + o.name : '') + '. Real photo, full story, Safe Trade Spot handoff. ' + TAIL,
    }
  }
  if (kind === 'trader' || kind === 'business') {
    const t = state.traders.get(id)
    if (!t) return null
    const biz = accountTypeOf(t.kind) === 'business'
    const name = biz && t.businessName ? t.businessName : t.name
    return { title: name + ' on Evenzo', description: (biz ? 'Business Tag · ' : 'Verified Digital Tag · ') + (getNeighborhood(t.neighborhood)?.name ?? '') + '. See what ' + name + ' is trading. ' + TAIL }
  }
  if (kind === 'stamp') {
    let line = ''
    if (id.startsWith('trade-')) {
      const o = state.offers.get(id.slice(6))
      const fi = o && state.items.get(o.fromItemId)
      const ti = o && state.items.get(o.toItemId)
      if (o && o.status === 'accepted' && fi && ti) line = fi.title + ' ⇄ ' + ti.title
      else return null
    } else {
      const st = state.stamps.get(id)
      if (!st) return null
      line = st.gave.join(', ') + ' ⇄ ' + st.got.join(', ')
    }
    return { title: 'Just swapped on Evenzo — zero cash, zero middlemen', description: line + '. ' + TAIL }
  }
  return null
}
