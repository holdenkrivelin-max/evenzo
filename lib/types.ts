import type { GuideSummary } from './value-guide'
import type { AccountType, CategoryId, Condition, MicroId, NeighborhoodId, TraderKind } from './catalog'

export interface TraderSummary {
  id: string
  name: string
  kind: TraderKind
  accountType: AccountType
  businessName: string | null
  businessFocus: string | null
  neighborhood: NeighborhoodId
  tag: string
  tagVerified: boolean
  idVerified: boolean
  selfieId?: string | null
  avatarPhotoId: string | null
  avatarUrl: string | null
  customAvatar: boolean
  monogram: string
  online: boolean
  joinedAt: number
  tradesCompleted: number
  firstTradeAt: number | null
  firstTradeStampId: string | null
  consistencyTier: ConsistencyTier | null
  /** THE FIRST 50: permanent Founding Trader stamp number (#1..#50, in verification order); null for everyone else. */
  foundingNumber: number | null
  foundingIssuedAt: number | null
}

/** THE FIRST 50 — real counts only (claimed never goes down; numbers are never re-issued). */
export interface FoundingStats {
  foundingTotal: 50
  foundingClaimed: number
  foundingRemaining: number
}

/** Evenzo Spotlight: a real completed trade involving at least one Founding Trader. */
export interface SpotlightTrade {
  id: string
  kind: 'offer' | 'lot'
  code: string | null
  completedAt: number
  areaName: string
  a: { trader: TraderSummary; gave: string }
  b: { trader: TraderSummary; gave: string }
}

// ---------- Trade Stamps & Consistency ----------
export type StampType = 'Floor Swap' | 'Clear-Out' | 'Sample-Sale Drop' | 'Drop'
export type ConsistencyTier = 'first-stamp' | 'steady' | 'regular' | 'anchor'

/** The Safe Trade Spot handoff record kept permanently on a Trade Stamp. */
export interface StampHandoff {
  spotName: string
  /** Null for a custom public spot the traders named themselves. */
  typeLabel: string | null
  address: string | null
  areaName: string | null
  custom: boolean
  checkIns: { name: string; byMe: boolean; at: number }[]
  safetyStatus: HandoffSafetyStatus
  alertsLogged: number
}
export type HandoffSafetyStatus = 'confirmed_safe' | 'completed_unconfirmed'

export interface TradeStampView {
  id: string
  code: string
  type: StampType
  stampedAt: number
  /** Exact elapsed ms from the offer / drop start to the completed swap or handoff; null when it was never recorded. */
  durationMs: number | null
  gave: string[]
  got: string[]
  neighborhood: string
  counterpart: TraderSummary | null
  counterpartName: string
  first: boolean
  handoff: StampHandoff | null
}

export interface ConsistencyView {
  message: string
  total: number
  activeWeeks: number
  activeMonths: number
  currentStreak: number
  bestStreak: number
  clean: { completed: number; stalled: number; ratePct: number | null }
  tier: ConsistencyTier | null
  tierName: string | null
  ladder: { tier: ConsistencyTier; name: string; rule: string; perks: { name: string; detail: string; live: boolean }[]; unlocked: boolean }[]
  next: { tier: ConsistencyTier; name: string; rule: string; progress: number; needs: { label: string; have: number; need: number }[]; mode: 'any' | 'all'; perks: string[] } | null
}

export interface ProfileView {
  stamps: TradeStampView[]
  consistency: ConsistencyView
}

export interface CategoryStat {
  category: CategoryId
  day: number
  dayShare: number | null
  listed: number
  week: number
  month: number
  weekShare: number | null
  monthShare: number | null
  trend: number | null
  weekAvgValue: number | null
  likelihood: number | null
  resolvedOffers: number
}

export interface MicroStat {
  micro: MicroId
  category: CategoryId
  day: number
  week: number
  month: number
  dayShare: number | null
  weekShare: number | null
  trend: number | null
  listed: number
  onlineTraders: number
}

export interface TradeHistoryEntry {
  at: number
  via: 'drop' | 'trade'
  dropTitle?: string
  from: string
  to: string
}

export interface ItemTag {
  id: string
  title: string
  category: CategoryId
  micro: MicroId
  microStat: MicroStat
  condition: Condition
  valueRef: number
  acquiredFrom: string
  store: string
  story: string
  brand?: string | null
  size?: string | null
  weight?: string | null
  fitNotes?: string | null
  model?: string | null
  year?: string | null
  itemType?: string | null
  guidelineConfirmed?: boolean | null
  guidelineSummary?: string | null
  expiresOn?: string | null
  placesLegalAccepted?: boolean | null
  legalGuidelinesAccepted?: boolean | null
  stayWindow?: string | null
  swapDetails?: string | null
  tradeHistory: TradeHistoryEntry[]
  inDrop: { id: string; title: string } | null
  createdAt: number
  status: 'available' | 'traded'
  photoId: string | null
  photoAt: number | null
  /** Digital Product Tag verification state, shown plainly on every item's Tag. */
  tagVerification?: { verified: boolean; label: string }
  owner: TraderSummary
  stat: CategoryStat
  offersReceived: number
  adjacentPlacesUrl: string
  storeUrl: string | null
  coaching?: string[]
}

import type { SuggestedSpot } from './safe-spots'
export interface SafeHandoffCounts {
  total: number
  spots: { id: string; name: string; typeLabel: string; areaName: string; count: number }[]
}
export type OfferAction = 'offered' | 'countered_time' | 'countered_item' | 'accepted' | 'declined'

export type GapBand = 'close' | 'fair' | 'wide'
export interface BandRow { answered: number; accepted: number }
export type BandRows = Record<GapBand, BandRow>
export interface TradeBands { all: BandRows; byCategory: Record<string, BandRows> }
export interface BaselineRow { n: number; avg: number; min: number; max: number }
export interface ValueBaselines { micros: Record<string, BaselineRow>; categories: Record<string, BaselineRow>; brands?: Record<string, BaselineRow>; drops?: BaselineRow | null; sampleSale?: BaselineRow | null }

/** One real completed trade: elapsed ms from offer / drop start to final completed swap or handoff. */
export interface TimingSample { ms: number; category: string; mode: StampType }
export interface ChoiceRow { answered: number; accepted: number; countered: number; declined: number; swapAccepted: number; swapCompleted: number }
export type ChoiceRows = Record<GapBand, ChoiceRow>
export interface ChoiceBands { all: ChoiceRows; byCategory: Record<string, ChoiceRows> }
export interface DropLinkStats { accepted: number; passed: number; done: number }

export interface TimeStat { n: number; avgMinutes: number | null; medianMinutes: number | null }
export interface TradeTimeStats { overall: TimeStat; byCategory: Record<string, TimeStat>; byMode: Record<string, TimeStat> }
export interface FullTradeTime {
  actualAvgMinutes: number | null
  actualMedianMinutes: number | null
  sampleCount: number
  scope: 'category-mode' | 'mode' | 'category' | 'floor' | null
  scopeLabel: string | null
  queueWaitMinutes: number
  estimatedMinutes: number | null
  note: string
}
export interface ChoiceRead {
  scope: 'category' | 'floor' | null
  answered: number
  acceptPct: number | null
  counterPct: number | null
  declinePct: number | null
  swapScope: 'category' | 'floor' | null
  swapAccepted: number
  swapCompleted: number
  completedSwapPct: number | null
  need: number
  note: string
}

export interface TradeRead {
  give: { id: string | null; title: string; valueRef: number }
  get: { id: string | null; title: string; valueRef: number }
  gap: number
  gapPct: number
  band: GapBand
  alignment: string
  likelihood: number | null
  basis: { scope: 'category' | 'floor' | null; answered: number; accepted: number; need: number; categoryName: string | null }
  likelihoodNote: string
  baseline: ({ scope: 'micro' | 'category'; name: string } & BaselineRow) | null
  closerMine: { id: string; title: string; valueRef: number; gapPct: number } | null
  closerFloor: { item: ItemTag; gapPct: number }[]
  time: FullTradeTime
  choices: ChoiceRead
}

export interface OfferMessage { id: string; byMe: boolean; text: string; at: number }

export interface HandoffSpotView {
  id: string | null
  name: string
  typeLabel: string | null
  address: string | null
  areaName: string | null
  custom: boolean
  why: string
}
export interface HandoffEventView { id: string; byMe: boolean; byName: string; at: number; kind: 'alert' | 'resume'; note: string }
export interface HandoffView {
  /** The suggested Safe Trade Spots for BOTH traders' areas (3–5). */
  suggestions: SuggestedSpot[]
  myAreaName: string
  theirAreaName: string
  spot: HandoffSpotView | null
  spotByMe: boolean
  spotAt: number | null
  meetAt: string | null
  checkIns: { me: number | null; them: number | null }
  paused: boolean
  /** Who raised the open alert (only that person can resume). */
  pausedByMe: boolean
  events: HandoffEventView[]
  /** Spot can still be changed (nobody has checked in, not paused, not complete). */
  canPick: boolean
  safetyStatus: HandoffSafetyStatus | null
}

export interface OfferView {
  id: string
  handoff: HandoffView | null
  messages: OfferMessage[]
  iAmInitiator: boolean
  myTurn: boolean
  status: 'open' | 'accepted' | 'declined'
  lastAction: OfferAction
  lastActorIsMe: boolean
  meetAt: string
  myItem: ItemTag
  theirItem: ItemTag
  counterpart: TraderSummary
  completedAt: number | null
  answeredAt: number | null
  acceptedAt: number | null
  swap: Record<string, { photoId: string; score: number; at: number; confirmed: boolean }> | null
  /** Always 'meet': every trade is an in-person Safe Trade Spot handoff (Stoop Drop retired). */
  mode: 'meet'
  createdAt: number
  updatedAt: number
  history: { byMe: boolean; action: OfferAction; at: number; meetAt?: string; itemTitle?: string }[]
}

export interface FeedParty {
  id: string
  name: string
  neighborhood: NeighborhoodId
  kind: TraderKind
  accountType: AccountType
  businessName?: string | null
  foundingNumber?: number | null
}

export interface FeedEvent {
  id: string
  at: number
  kind: 'listed' | 'offered' | 'countered_time' | 'countered_item' | 'accepted' | 'completed'
  actor: FeedParty
  counterpart?: FeedParty
  item: { title: string; category: CategoryId }
  otherItem?: { title: string; category: CategoryId }
  meetAt?: string
}

export interface OnlineTrader {
  trader: TraderSummary
  distanceMi: number
  items: ItemTag[]
}

export interface NeighborhoodMover {
  neighborhood: NeighborhoodId
  category: CategoryId
  share: number
  count: number
}

export interface FloorPayload {
  me: TraderSummary | null
  profile: ProfileView | null
  online: OnlineTrader[]
  directory: ItemTag[]
  myItems: ItemTag[]
  offers: OfferView[]
  feed: FeedEvent[]
  stats: {
    categories: CategoryStat[]
    micros: MicroStat[]
    dayTotal: number
    weekTotal: number
    monthTotal: number
    movers: NeighborhoodMover[]
  }
  counts: { tradersOnline: number; itemsListed: number; tradesThisWeek: number }
  wants: WantView[]
  myWants: WantView[]
  wantedFromMe: { item: ItemTag; wants: WantView[] }[]
  clearouts: ClearOutView[]
  lots: LotView[]
  clearoutStats: { completed: number; piecesTraded: number }
  drops: DropView[]
  dropStats: { closed: number; piecesMoved: number }
  valueRead: { bands: TradeBands; baselines: ValueBaselines; timing: TimingSample[]; choices: ChoiceBands; dropLinks: DropLinkStats }
  queue: QueueView
  platform: PlatformCounts
  founding: FoundingStats
  spotlight: SpotlightTrade[]
  serverTime: number
}

export interface WantView {
  id: string
  title: string
  category: CategoryId
  micro: MicroId
  neighborhood: NeighborhoodId
  createdAt: number
  trader: TraderSummary
  distanceMi: number
  mine: boolean
  matches: { item: ItemTag; at: number; offered: boolean }[]
  firstLook: boolean
  priority: boolean
}

export interface ClearOutView {
  id: string
  title: string
  note: string
  deadline: string | null
  createdAt: number
  status: 'open' | 'complete'
  completedAt: number | null
  owner: TraderSummary
  mine: boolean
  distanceMi: number
  pieces: ItemTag[]
  total: number
  traded: number
  hasOpenLotOffer: boolean
}

export interface LotView {
  id: string
  clearOutId: string
  clearOutTitle: string
  iAmOwner: boolean
  counterpart: TraderSummary
  pieces: ItemTag[]
  takerItems: ItemTag[]
  lotValue: number
  takerValue: number
  status: 'open' | 'accepted' | 'declined'
  meetAt: string
  completedAt: number | null
  myPhoto: { photoId: string; at: number; confirmed: boolean } | null
  theirPhoto: { photoId: string; at: number; confirmed: boolean } | null
  createdAt: number
  updatedAt: number
}

// ---------- Trade experts: Beck (search & matching) and Becka (deep trade intelligence) ----------
export interface TradeQuery {
  text: string
  item: string
  category: string
  micro: string
  brand: string
  size: string
  weight: string
  description: string
  area: string
  fitNotes?: string
  valueRef?: string
  myItemId?: string
  model?: string
  year?: string
  itemType?: string
  condition?: string
}

export type ExpertId = 'beck' | 'becka' | 'both'
export type SwapVia = 'floor' | 'sample-sale' | 'drop'

export interface ValueRange { n: number; avg: number; min: number; max: number }

export interface BeckMatch {
  item: ItemTag
  score: number
  reasons: string[]
  inArea: boolean
  drop: { id: string; title: string; type: SwapVia; status: string } | null
  value: { gapPct: number; band: GapBand; likelihood: number | null } | null
}

export interface BeckValueMatch {
  yourRef: number
  yourTitle: string | null
  closest: { itemId: string; title: string; theirRef: number; gapPct: number; band: GapBand } | null
  likelihood: number | null
  likelihoodNote: string
  wide: boolean
  closer: { id: string; title: string; valueRef: number; gapPct: number; dropTitle: string | null }[]
  summary: string
}

export interface TradeUpRow {
  item: ItemTag
  upPct: number
  gapPct: number
  band: GapBand
  likelihood: number | null
  likelihoodNote: string
  drop: { id: string; title: string; type: SwapVia; status: string } | null
}
/** "What you could trade up for": real live floor / Drop pieces valued roughly 15%–55% above your item's value ref. */
export interface TradeUpRead {
  yourRef: number
  yourTitle: string | null
  lo: number
  hi: number
  rows: TradeUpRow[]
  empty: string | null
}

export interface VoteTally {
  pairKey: string
  total: number
  wouldTrade: number
  stretch: number
  pct: number | null
  mine: 'would_trade' | 'stretch' | null
}

export interface SwapSideRead { title: string; brand: string | null; neighborhood: NeighborhoodId; valueRef: number; matched: boolean }
export interface SwapRead { at: number; a: SwapSideRead; b: SwapSideRead; via: SwapVia; dropTitle: string | null }

export interface AreaRead {
  neighborhood: NeighborhoodId
  yours: boolean
  liveAll: number
  liveMatching: number
  swapsWeekAll: number
  swapsWeekMatching: number
  value: ValueRange | null
  pairs: SwapRead[]
  floorSwapsWeek: number
  dropSwapsWeek: number
}

export interface BrandRead {
  name: string
  live: number
  traders: number
  value: ValueRange | null
  swapsWeek: number
  swapsMonth: number
  tradedFor: { gave: string; got: string; at: number }[]
  areas: NeighborhoodId[]
  liveFloor: number
  liveDrops: number
  dropSwapsWeek: number
  dropSwapsMonth: number
}

export interface TradeExpertsResult {
  expert: ExpertId
  /** Auto Trade-Value Guide estimate for the item asked about (null when there is nothing to estimate from). */
  guide?: GuideSummary | null
  query: TradeQuery
  searched: string[]
  fit: { category: CategoryId; micro: MicroId; matched: boolean } | null
  beck: {
    headline: string
    matches: BeckMatch[]
    totalMatches: number
    liveMatching: number
    pairsWith: { micro: MicroId; n: number }[]
    dropMatches: number
    valueMatch: BeckValueMatch | null
    valueNote: string | null
    tradeUp: TradeUpRead | null
  }
  becka: {
    brand: BrandRead | null
    brandNote: string | null
    value: {
      live: ValueRange | null
      liveFloor: ValueRange | null
      liveDrops: ValueRange | null
      week: ValueRange | null
      weekFloor: ValueRange | null
      weekDrops: ValueRange | null
      month: ValueRange | null
      monthFloor: ValueRange | null
      monthDrops: ValueRange | null
      sampleSale: ValueRange | null
    }
    thisWeek: SwapRead[]
    thisWeekCount: number
    community: {
      onFloor: number
      matchingLive: number
      openOffers: number
      openOffersMatching: number
      swapsToday: number
      swapsWeek: number
      swapsWeekMatching: number
      tradersOnline: number
      likelihood: number | null
      likelihoodScope: string
      resolvedOffers: number
      inDrops: number
      inDropsMatching: number
      dropSwapsWeek: number
      dropSwapsWeekMatching: number
      floorSwapsWeek: number
    }
    areas: AreaRead[]
    notes: string[]
  }
}

// ---------- Drops & Sample-Sale Drops ----------
export type DropKind = 'sample-sale' | 'drop'
export type FitStatus = 'match' | 'mismatch' | 'unknown' | 'na'

export interface DropEntryView {
  place: number
  enteredAt: number
  trader: TraderSummary
  item: ItemTag
  mySize: string
  status: 'in' | 'passed' | 'stalled'
  mine: boolean
}

export interface DropEdgeView {
  itemId: string
  itemTitle: string
  giver: TraderSummary
  receiver: TraderSummary
  photoId: string | null
  score: number | null
  confirmed: boolean
  done: boolean
  iGive: boolean
}

export interface DropLinkView {
  give: ItemTag
  to: TraderSummary
  get: ItemTag
  from: TraderSummary
  balance: number
  fit: { status: FitStatus; text: string }
  accepted: boolean
  changed: boolean
  outEdge: DropEdgeView | null
  inEdge: DropEdgeView | null
}

export interface DropRecordView {
  chainLength: number
  completedLinks: number
  moved: { pieceTitle: string; fromName: string; toName: string; mineGave: boolean; mineGot: boolean }[]
  rolled: { itemId: string; pieceTitle: string; ownerName: string; why: string; mine: boolean; canRoll: boolean }[]
  note: string
}

export interface DropView {
  id: string
  title: string
  type: DropKind
  category: string
  neighborhood: string
  opensAt: number
  instant: boolean
  note: string
  createdAt: number
  status: 'upcoming' | 'open' | 'closed'
  due: boolean
  host: TraderSummary
  hostIsMe: boolean
  entries: DropEntryView[]
  myEntry: DropEntryView | null
  canOpenNow: boolean
  phase: 'accepting' | 'handoff' | null
  acceptBy: number | null
  handoffBy: number | null
  chainRun: number
  chainLength: number
  reroutes: { at: number; text: string }[]
  chain: { trader: TraderSummary; give: string; get: string; accepted: boolean; handoffDone: boolean }[]
  myLink: DropLinkView | null
  record: DropRecordView | null
  closedAt: number | null
  nextDrop: { id: string; title: string; opensAt: number } | null
}


// ---------- Evenzo Digital Queue ----------
export type QueueStatus = 'up_now' | 'on_deck' | 'waiting' | 'checked_in' | 'completed' | 'passed' | 'expired'
export type QueueScope = 'item' | 'drop'

export interface QueueTicket {
  id: string
  /** Q-001 style, numbered inside one line. */
  code: string
  scope: QueueScope
  /** itemId (scope 'item') or dropId (scope 'drop'). */
  targetId: string
  targetTitle: string
  area: string
  traderId: string
  offeredItemId?: string
  /** Position in the active line, 1-based; 0 once the ticket is no longer active. Computed on read. */
  position: number
  status: QueueStatus
  slotMinutes: number
  joinedAt: number
  calledAt?: number
  expiresAt?: number
  checkedInAt?: number
  endedAt?: number
  /** Drop lines: the trader's Founding Trader number at join time — Founding Traders get first entry. */
  priority?: number | null
}

export interface QueueTicketView {
  id: string
  code: string
  scope: QueueScope
  targetId: string
  targetTitle: string
  area: string
  trader: TraderSummary
  offeredItemTitle: string | null
  position: number
  status: QueueStatus
  slotMinutes: number
  joinedAt: number
  calledAt: number | null
  expiresAt: number | null
  checkedInAt: number | null
  mine: boolean
  /** (position - 1) * slotMinutes */
  waitMinutes: number
  canComplete: boolean
}

export interface QueueLineView {
  scope: QueueScope
  targetId: string
  targetTitle: string
  area: string
  slotMinutes: number
  tickets: QueueTicketView[]
}

export interface QueueView {
  lines: QueueLineView[]
  mine: QueueTicketView[]
}

export interface PlatformWindow {
  trades: number
  tradersActive: number
  tradersJoined: number
  itemsListed: number
  offersSent: number
}
export interface PlatformPeriod {
  label: string
  date?: string
  trades: number
  tradersJoined: number
  tradersActive: number
  itemsListed: number
}
export type PlatformWindowKey = 'today' | 'week' | 'month' | 'all'
export interface PlatformCounts {
  asOf: number
  timeZone: 'America/New_York'
  tradersTotal: number
  tradersVerified: number
  /** Real split of tradersTotal: Business / Showroom accounts vs individuals (0 when none). */
  businessesTotal: number
  individualsTotal: number
  /** Real tracked handoffs: completed trades where both traders checked in at a chosen public spot (0 when none). */
  safeHandoffs: SafeHandoffCounts
  windows: Record<PlatformWindowKey, PlatformWindow & { label: string; note: string }>
  daily: PlatformPeriod[]
  weekly: PlatformPeriod[]
  monthly: PlatformPeriod[]
  foundingTotal: 50
  foundingClaimed: number
  foundingRemaining: number
}
