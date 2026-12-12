import type { CategoryId, Condition, MicroId, NeighborhoodId, TraderKind } from './catalog'

export interface TraderSummary {
  id: string
  name: string
  kind: TraderKind
  neighborhood: NeighborhoodId
  tag: string
  tagVerified: boolean
  selfieId?: string | null
  online: boolean
  joinedAt: number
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
  createdAt: number
  status: 'available' | 'traded'
  photoId: string | null
  photoAt: number | null
  owner: TraderSummary
  stat: CategoryStat
  offersReceived: number
  adjacentPlacesUrl: string
  storeUrl: string | null
  coaching?: string[]
}

export type OfferAction = 'offered' | 'countered_time' | 'countered_item' | 'accepted' | 'declined'

export interface OfferView {
  id: string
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
  swap: Record<string, { photoId: string; score: number; at: number; confirmed: boolean }> | null
  mode: 'meet' | 'stoop'
  stoopWindowEnd: number | null
  stoopChosenByMe: boolean
  stoopReopenedAt: number | null
  createdAt: number
  updatedAt: number
  history: { byMe: boolean; action: OfferAction; at: number; meetAt?: string; itemTitle?: string }[]
}

export interface FeedParty {
  name: string
  neighborhood: NeighborhoodId
  kind: TraderKind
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
}

export interface ValueRange { n: number; avg: number; min: number; max: number }

export interface BeckMatch { item: ItemTag; score: number; reasons: string[]; inArea: boolean }

export interface SwapSideRead { title: string; brand: string | null; neighborhood: NeighborhoodId; valueRef: number; matched: boolean }
export interface SwapRead { at: number; a: SwapSideRead; b: SwapSideRead }

export interface AreaRead {
  neighborhood: NeighborhoodId
  yours: boolean
  liveAll: number
  liveMatching: number
  swapsWeekAll: number
  swapsWeekMatching: number
  value: ValueRange | null
  pairs: SwapRead[]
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
}

export interface TradeExpertsResult {
  query: TradeQuery
  searched: string[]
  fit: { category: CategoryId; micro: MicroId; matched: boolean } | null
  beck: {
    headline: string
    matches: BeckMatch[]
    totalMatches: number
    liveMatching: number
    pairsWith: { micro: MicroId; n: number }[]
  }
  becka: {
    brand: BrandRead | null
    brandNote: string | null
    value: { live: ValueRange | null; week: ValueRange | null; month: ValueRange | null }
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
    }
    areas: AreaRead[]
    notes: string[]
  }
}
