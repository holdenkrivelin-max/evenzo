import { randomBytes, randomUUID } from 'node:crypto'
import {
  CATEGORIES,
  CONDITIONS,
  classifyItem,
  getMicro,
  getCategory,
  getNeighborhood,
  isCategoryId,
  isNeighborhoodId,
  isTraderKind,
  mapsSearchUrl,
  milesBetween,
  type CategoryId,
  type Condition,
  type MicroId,
  type NeighborhoodId,
  type TraderKind,
} from './catalog'
import type {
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
} from './types'
import * as db from './db'
import { similarity, MATCH_THRESHOLD, type Fingerprint, type PhotoPurpose } from './photos'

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
  neighborhood: NeighborhoodId
  tag: string
  joinedAt: number
  lastSeen: number
  verified?: { at: number; credentialId: string; publicKey: string; counter: number; transports?: string[]; selfieId: string } | null
  challenge?: { value: string; at: number } | null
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
  createdAt: number
  status: 'available' | 'traded'
  photoId?: string
  photoAt?: number
  clearOutId?: string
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
  completedAt?: number | null
  swap?: Record<string, SwapSide>
  mode?: 'meet' | 'stoop'
  stoopBy?: string
  stoopAt?: number
  stoopWindowEnd?: number
  stoopReopenedAt?: number | null
  history: { by: string; action: OfferAction; at: number; meetAt?: string; itemId?: string }[]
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
}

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
})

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
function tossedRead(traderId: string | null, title: string) {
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
  }
}

export function tossRead(traderId: string, input: Record<string, unknown>) {
  const me = requireVerified(state.traders.get(traderId))
  void me
  const ph = typeof input.photoId === 'string' ? state.photos.get(input.photoId) : undefined
  if (!ph || ph.ownerId !== traderId || ph.purpose !== 'toss' || ph.used) throw new FloorError('Take one fresh photo with the in-app camera first')
  const title = cleanText(input.title, 'What is it', 60, true)
  return { ...tossedRead(traderId, title), photoId: ph.id }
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
  const placed = addItem(traderId, { condition: 'Good', ...input })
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
  const mine = [...state.items.values()].filter((i) => i.ownerId === takerId && i.status === 'available' && !inOpenLot(i.id))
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
  return [...state.items.values()].filter((i) => i.clearOutId === c.id && i.status === 'available' && !inOpenLot(i.id))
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
      closeClearOutIfDone(c.id)
    }
  } else {
    throw new FloorError('Unknown action')
  }
  l.updatedAt = now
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
    state.photos = new Map((data.photos ?? []).map((ph) => [ph.id, ph]))
    state.wants = new Map((data.wants ?? []).map((w) => [w.id, w]))
    state.wants ??= new Map()
    state.clearouts = new Map((data.clearouts ?? []).map((c) => [c.id, c]))
    state.lots = new Map((data.lots ?? []).map((l) => [l.id, l]))
    state.feed = data.feed ?? []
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
  save()
}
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
  return { name: t.name, neighborhood: t.neighborhood, kind: t.kind }
}

function pushFeed(event: Omit<FeedEvent, 'id' | 'at'>) {
  state.feed.unshift({ ...event, id: randomUUID(), at: Date.now() })
  if (state.feed.length > FEED_LIMIT) state.feed.length = FEED_LIMIT
}

function newTag() {
  const hex = randomBytes(4).toString('hex').toUpperCase()
  return `EVZ-${hex.slice(0, 4)}-${hex.slice(4)}`
}

export function joinFloor(input: { name: unknown; neighborhood: unknown; kind: unknown }) {
  const name = cleanText(input.name, 'Name', 40, true)
  if (name.length < 2) throw new FloorError('Name must be at least 2 characters')
  if (!isNeighborhoodId(input.neighborhood)) throw new FloorError('Pick your neighborhood')
  if (!isTraderKind(input.kind)) throw new FloorError('Pick who is trading')
  const now = Date.now()
  const trader: Trader = {
    id: randomUUID(),
    name,
    kind: input.kind,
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
  const out: { brand?: string; size?: string; weight?: string } = {}
  const brand = cleanText(input.brand, 'Brand', 40)
  const size = cleanText(input.size, 'Size', 40)
  const weight = cleanText(input.weight, 'Weight', 30)
  if (brand) out.brand = brand
  if (size) out.size = size
  if (weight) out.weight = weight
  return out
}

/** Read-only view of the floor for Beck & Becka's trade intelligence. */
export function rawFloor() {
  return { items: [...state.items.values()], offers: [...state.offers.values()], traders: state.traders }
}

export function addItem(traderId: string, input: Record<string, unknown>) {
  const owner = requireVerified(state.traders.get(traderId))
  const title = cleanText(input.title, 'Item name', 60, true)
  if (input.category !== undefined && input.category !== '' && !isCategoryId(input.category)) {
    throw new FloorError('Unknown category')
  }
  const placement = classifyItem(
    title,
    owner.kind,
    typeof input.category === 'string' ? input.category : undefined,
  )
  const condition = CONDITIONS.find((c) => c === input.condition)
  if (!condition) throw new FloorError('Pick a condition')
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
    story: cleanText(input.story, 'Story', 280),
    ...optionalSpecs(input),
    createdAt: Date.now(),
    status: 'available',
  }
  const owned = [...state.items.values()].filter((i) => i.ownerId === traderId && i.status === 'available')
  if (owned.length >= 200) throw new FloorError('You can have up to 200 items on the floor')
  const ph = takeFreshPhoto(traderId, input.photoId, ['listing', 'toss'])
  item.photoId = ph.id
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

export function previewPlacement(title: unknown, kind?: string) {
  const text = cleanText(title, 'Item name', 60)
  if (!text) return null
  return classifyItem(text, kind)
}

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
      .filter((i) => i.ownerId === traderId && i.status === 'available' && !openPairs.has(`${i.id}:${toItem.id}`))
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
  const duplicate = [...state.offers.values()].some(
    (o) => o.status === 'open' && o.fromItemId === fromItem.id && o.toItemId === toItem.id,
  )
  if (duplicate) throw new FloorError('You already have this exact offer open', 409)
  const to = state.traders.get(toItem.ownerId)!
  if (!to.verified) throw new FloorError('That trader has not verified their Tag yet', 409)
  const now = Date.now()
  const meetAt = input.meetAt ? parseMeetAt(input.meetAt) : proposeMeetAt(now)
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
  const offer = state.offers.get(offerId)
  if (!offer || (offer.fromId !== traderId && offer.toId !== traderId)) {
    throw new FloorError('Offer not found', 404)
  }
  requireVerified(state.traders.get(traderId))
  const action = input.action
  reopenExpiredStoops()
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
      if (!item || item.ownerId !== expectedOwner || item.status !== 'available') {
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
      offer.history.push({ by: traderId, action: 'countered_item', at: now, itemId: item.id })
      offer.lastActorId = traderId
      offer.updatedAt = now
      save()
      return
    } else {
      throw new FloorError('Unknown action')
    }
  }
  offer.history.push({
    by: traderId,
    action: offer.lastAction,
    at: now,
    meetAt: offer.lastAction === 'countered_time' ? offer.meetAt : undefined,
  })
  offer.lastActorId = traderId
  offer.updatedAt = now
  save()
}

const STOOP_GRACE_MS = 2 * 60 * 60_000

// Stoop Drop: if the pickup is not confirmed by both sides inside the agreed window (meet time + 2 hours), the trade
// reopens — items go back on the floor and both sides see it plainly.
function reopenExpiredStoops() {
  const now = Date.now()
  let changed = false
  for (const o of state.offers.values()) {
    if (o.mode !== 'stoop' || o.status !== 'accepted' || o.completedAt || !o.stoopWindowEnd || now <= o.stoopWindowEnd) continue
    o.status = 'open'
    o.turn = o.toId
    o.lastAction = 'offered'
    o.acceptedAt = null
    o.swap = {}
    o.mode = 'meet'
    o.stoopReopenedAt = now
    o.updatedAt = now
    for (const id of [o.fromItemId, o.toItemId]) { const it = state.items.get(id); if (it) it.status = 'available' }
    changed = true
  }
  if (changed) save()
}

// The swap: each giver takes a fresh in-app photo of the item at the handoff; it is compared with the listing photo, and
// the receiver confirms what they got matches the listing. The trade completes only when both items are confirmed.
function swapStep(offer: Offer, traderId: string, action: string, input: Record<string, unknown>) {
  if (offer.status !== 'accepted' || offer.completedAt) throw new FloorError('This trade is not waiting on a swap', 409)
  const now = Date.now()
  offer.swap ??= {}
  const itemIds = [offer.fromItemId, offer.toItemId]
  if (action === 'stoop_choose') {
    if (offer.mode === 'stoop') throw new FloorError('Stoop Drop is already on for this trade', 409)
    offer.mode = 'stoop'
    offer.stoopBy = traderId
    offer.stoopAt = now
    offer.stoopWindowEnd = Math.max(new Date(offer.meetAt).getTime(), now) + STOOP_GRACE_MS
    offer.stoopReopenedAt = null
    offer.updatedAt = now
    return
  }
  if (action === 'stoop_meet') {
    if (offer.mode !== 'stoop') throw new FloorError('This trade is not a Stoop Drop', 409)
    if (Object.keys(offer.swap).length) throw new FloorError('A stoop photo is already in — finish the Stoop Drop or call it off', 409)
    offer.mode = 'meet'
    offer.updatedAt = now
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
  const itemId = typeof input.itemId === 'string' ? input.itemId : ''
  if (!itemIds.includes(itemId)) throw new FloorError('That item is not part of this trade')
  const item = state.items.get(itemId)!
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
    if (side.score < MATCH_THRESHOLD && input.override !== true) {
      throw new FloorError(`The handoff photo only matches the listing photo ${side.score}%. Check the item in front of you — confirm only if it is the same piece.`, 409)
    }
    side.confirmed = true
    side.confirmedAt = now
  }
  offer.updatedAt = now
  offer.lastActorId = traderId
  if (itemIds.every((id) => offer.swap![id]?.confirmed)) {
    offer.completedAt = now
    const a = state.traders.get(offer.fromId)!
    const b = state.traders.get(offer.toId)!
    const fi = state.items.get(offer.fromItemId)!
    const ti = state.items.get(offer.toItemId)!
    offer.updatedAt = now
    pushFeed({ kind: 'completed', actor: party(a), counterpart: party(b), item: { title: fi.title, category: fi.category }, otherItem: { title: ti.title, category: ti.category } })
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

function summarize(trader: Trader, now: number): TraderSummary {
  return {
    id: trader.id,
    name: trader.name,
    kind: trader.kind,
    neighborhood: trader.neighborhood,
    tag: trader.tag,
    tagVerified: !!trader.verified,
    selfieId: trader.verified?.selfieId ?? null,
    online: now - trader.lastSeen <= ONLINE_WINDOW_MS,
    joinedAt: trader.joinedAt,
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

export function getFloor(viewerId: string | null): FloorPayload {
  reopenExpiredStoops()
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
      condition: item.condition,
      valueRef: item.valueRef,
      acquiredFrom: item.acquiredFrom,
      store: item.store,
      story: item.story,
      brand: item.brand ?? null,
      size: item.size ?? null,
      weight: item.weight ?? null,
      createdAt: item.createdAt,
      status: item.status,
      photoId: item.photoId ?? null,
      photoAt: item.photoAt ?? null,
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
    available.filter((i) => i.ownerId !== viewerId && !heldForFirstLook(i, viewerId, now)),
    now,
  ).map((i) => tagFor(i))

  const online = [...state.traders.values()]
    .filter((t) => t.id !== viewerId && now - t.lastSeen <= ONLINE_WINDOW_MS)
    .map((t) => ({
      trader: summarize(t, now),
      distanceMi: viewer ? Math.round(milesBetween(viewer.neighborhood, t.neighborhood) * 10) / 10 : 0,
      items: directory.filter((i) => i.owner.id === t.id),
    }))
    .sort((a, b) => a.distanceMi - b.distanceMi || b.items.length - a.items.length)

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
            swap: o.swap ?? null,
            mode: o.mode ?? 'meet',
            stoopWindowEnd: o.stoopWindowEnd ?? null,
            stoopChosenByMe: o.stoopBy === viewer.id,
            stoopReopenedAt: o.stoopReopenedAt ?? null,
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
  const tradesThisWeek = [...state.offers.values()].filter(
    (o) => o.status === 'accepted' && o.completedAt && now - o.completedAt <= WEEK_MS,
  ).length

  return {
    me: viewer ? summarize(viewer, now) : null,
    online,
    directory,
    myItems,
    offers,
    feed: state.feed.slice(0, 40),
    stats: { categories, micros, dayTotal, weekTotal, monthTotal, movers: computeMovers(now) },
    counts: {
      tradersOnline: [...state.traders.values()].filter((t) => now - t.lastSeen <= ONLINE_WINDOW_MS).length,
      itemsListed: available.length,
      tradesThisWeek,
    },
    ...wantedBoard(viewerId, now, tagFor),
    ...clearOutBoard(viewerId, now, tagFor),
    serverTime: now,
  }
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
    }
  }
  const open = [...state.wants.values()].filter((w) => w.status === 'open').sort((a, b) => b.createdAt - a.createdAt)
  const wants = open.map(view)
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
