// Beck (Trade Search & Matching Expert) and Becka (Deep Trade Intelligence Expert).
// Everything here is computed from real listings, offers and completed swaps. Nothing is generated, guessed or priced:
// value refs are trade-only tallies. Where the floor has no data, the result says so.
import {
  CATEGORIES,
  NEIGHBORHOODS,
  classifyItem,
  getCategory,
  getMicro,
  isCategoryId,
  isNeighborhoodId,
  type CategoryId,
  type MicroId,
  type NeighborhoodId,
} from './catalog'
import { FloorError, getFloor, pairsFor, rawFloor, type Item } from './store'
import type { AreaRead, BeckMatch, BrandRead, SwapRead, SwapSideRead, TradeExpertsResult, TradeQuery, ValueRange } from './types'

const DAY = 86_400_000
const WEEK = 7 * DAY
const MONTH = 30 * DAY
const STOP = new Set(['the', 'and', 'for', 'with', 'any', 'what', 'whats', 'how', 'are', 'who', 'this', 'that', 'week', 'today', 'trade', 'trading', 'traded', 'tell', 'about', 'item', 'items', 'floor', 'evenzo', 'beck', 'becka', 'looking', 'find', 'does', 'fits', 'where', 'have', 'has', 'size', 'weight', 'brand'])

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s.-]/g, ' ').replace(/\s+/g, ' ').trim()
const stem = (w: string) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w)
const terms = (s: string) => norm(s).split(' ').map((w) => w.replace(/^[.-]+|[.-]+$/g, '')).filter((w) => w.length > 2 && !STOP.has(w)).map(stem)
const compact = (s: string) => s.toLowerCase().replace(/[^a-z0-9.]/g, '')

/** Weight in pounds when it can be read ("12 lb", "5kg", "8 oz"), else null. */
export function weightLb(s: string | undefined | null): number | null {
  if (!s) return null
  const m = s.toLowerCase().match(/(\d+(?:\.\d+)?)\s*(lbs?|pounds?|kgs?|kilos?|kilograms?|oz|ounces?|g|grams?)?\b/)
  if (!m) return null
  const n = Number(m[1])
  const u = m[2] ?? 'lb'
  if (/^k/.test(u)) return n * 2.20462
  if (/^(oz|ounce)/.test(u)) return n / 16
  if (/^g/.test(u)) return n / 453.592
  return n
}

function sizeMatch(want: string, have: string) {
  const a = compact(want)
  const b = compact(have)
  if (!a || !b) return false
  if (a === b || (a.length > 1 && b.includes(a)) || (b.length > 1 && a.includes(b))) return true
  const ta = new Set(norm(want).split(' '))
  return norm(have).split(' ').some((t) => t.length > 0 && ta.has(t))
}

export function cleanQuery(raw: unknown): TradeQuery {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const s = (k: string, max: number) => {
    const v = o[k]
    if (v === undefined || v === null || v === '') return ''
    if (typeof v !== 'string') throw new FloorError(k + ' must be text')
    const t = v.replace(/\s+/g, ' ').trim()
    if (t.length > max) throw new FloorError(k + ' must be ' + max + ' characters or fewer')
    return t
  }
  const q: TradeQuery = {
    text: s('text', 300),
    item: s('item', 80),
    category: s('category', 30),
    micro: s('micro', 30),
    brand: s('brand', 40),
    size: s('size', 40),
    weight: s('weight', 30),
    description: s('description', 300),
    area: s('area', 30),
  }
  if (q.category && !isCategoryId(q.category)) throw new FloorError('Unknown category')
  if (q.micro) {
    const m = getMicro(q.micro)
    if (!m) throw new FloorError('Unknown micro category')
    if (q.category && m.category !== q.category) throw new FloorError('That micro category is not in that category')
    q.category = m.category
  }
  if (q.area && !isNeighborhoodId(q.area)) throw new FloorError('Unknown area')
  if (!q.text && !q.item && !q.category && !q.micro && !q.brand && !q.size && !q.weight && !q.description) {
    throw new FloorError('Tell Beck what you are trading: an item, a category, a brand, a size, a weight or a description')
  }
  return q
}

interface Ctx {
  q: TradeQuery
  free: string[]
  placedMicro: MicroId | null
  brandWant: string
  wantLb: number | null
}

function buildCtx(q: TradeQuery, knownBrands: string[]): Ctx {
  const free = [...new Set(terms(q.item + ' ' + q.text + ' ' + q.description))]
  const nameText = (q.item || q.text || q.description).slice(0, 60)
  const placed = !q.micro && nameText ? classifyItem(nameText) : null
  let brandWant = q.brand
  if (!brandWant) {
    const hay = ' ' + norm(q.item + ' ' + q.text + ' ' + q.description) + ' '
    brandWant = knownBrands.find((b) => hay.includes(' ' + norm(b) + ' ')) ?? ''
  }
  return { q, free, placedMicro: placed?.matched ? placed.micro : null, brandWant, wantLb: weightLb(q.weight) }
}

function brandOf(i: Item) {
  return i.brand ?? ''
}
function brandHit(i: Item, brand: string) {
  if (!brand) return false
  const b = norm(brand)
  return norm(brandOf(i)) === b || (' ' + norm(i.title) + ' ').includes(' ' + b + ' ')
}

/** Score one item against the query. null = excluded. */
function matchItem(i: Item, c: Ctx): { score: number; reasons: string[] } | null {
  const { q } = c
  const reasons: string[] = []
  let score = 0
  if (q.micro && i.micro !== q.micro) return null
  if (q.category && i.category !== q.category) return null
  if (q.micro) { score += 4; reasons.push('same micro category') }
  else if (q.category) { score += 2; reasons.push('same category') }
  if (c.brandWant) {
    if (!brandHit(i, c.brandWant)) return null
    score += 4
    reasons.push('brand ' + (brandOf(i) || c.brandWant))
  }
  if (q.size) {
    if (i.size) {
      if (!sizeMatch(q.size, i.size)) return null
      score += 3
      reasons.push('size ' + i.size)
    } else if (sizeMatch(q.size, i.title)) { score += 2; reasons.push('size in the title') }
    else reasons.push('size not listed')
  }
  if (q.weight) {
    const have = weightLb(i.weight)
    if (c.wantLb !== null && have !== null) {
      if (Math.abs(have - c.wantLb) / Math.max(c.wantLb, 0.01) > 0.25) return null
      score += 3
      reasons.push('weight ' + i.weight)
    } else if (i.weight && compact(i.weight) === compact(q.weight)) { score += 3; reasons.push('weight ' + i.weight) }
    else if (!i.weight) reasons.push('weight not listed')
    else return null
  }
  if (c.free.length) {
    const hay = new Set(terms([i.title, i.brand ?? '', i.story, getMicro(i.micro)?.name ?? '', getCategory(i.category)?.name ?? ''].join(' ')))
    const hit = c.free.filter((w) => hay.has(w))
    if (!q.micro && !q.category && !hit.length && !(c.placedMicro && i.micro === c.placedMicro) && !c.brandWant) return null
    if (hit.length) {
      score += (hit.length / c.free.length) * 4
      reasons.push('matches "' + hit.slice(0, 3).join(' ') + '"')
    }
    if (c.placedMicro && i.micro === c.placedMicro) { score += 2; reasons.push('same micro category') }
  }
  if (score <= 0) return null
  return { score, reasons: [...new Set(reasons)] }
}

function range(values: number[]): ValueRange | null {
  if (!values.length) return null
  return { n: values.length, avg: Math.round(values.reduce((a, b) => a + b, 0) / values.length), min: Math.min(...values), max: Math.max(...values) }
}

export function tradeExperts(viewerId: string | null, rawQuery: unknown): TradeExpertsResult {
  const q = cleanQuery(rawQuery)
  const floor = getFloor(viewerId)
  const raw = rawFloor()
  const now = floor.serverTime
  const itemById = new Map(raw.items.map((i) => [i.id, i]))
  const hoodOf = (traderId: string) => raw.traders.get(traderId)?.neighborhood as NeighborhoodId | undefined
  const knownBrands = [...new Set(raw.items.map(brandOf).filter(Boolean))]
  const c = buildCtx(q, knownBrands)
  const myHood = (floor.me?.neighborhood ?? null) as NeighborhoodId | null
  const yourHood = (isNeighborhoodId(q.area) ? q.area : myHood) as NeighborhoodId | null

  // Completed swaps (both sides), with the owner area of each side.
  const swaps = raw.offers
    .filter((o) => o.status === 'accepted' && o.completedAt)
    .map((o) => {
      const a = itemById.get(o.fromItemId)
      const b = itemById.get(o.toItemId)
      const ha = hoodOf(o.fromId)
      const hb = hoodOf(o.toId)
      return a && b && ha && hb ? { at: o.completedAt as number, a, b, ha, hb } : null
    })
    .filter((x): x is NonNullable<typeof x> => !!x)
    .sort((x, y) => y.at - x.at)

  const side = (i: Item, h: NeighborhoodId): SwapSideRead => ({
    title: i.title, brand: i.brand ?? null, neighborhood: h, valueRef: i.valueRef, matched: !!matchItem(i, c),
  })
  const toRead = (s: (typeof swaps)[number]): SwapRead => ({ at: s.at, a: side(s.a, s.ha), b: side(s.b, s.hb) })
  const swapMatches = (s: (typeof swaps)[number]) => !!matchItem(s.a, c) || !!matchItem(s.b, c)
  const matchedSides = (s: (typeof swaps)[number]) => [matchItem(s.a, c) ? s.a : null, matchItem(s.b, c) ? s.b : null].filter((x): x is Item => !!x)

  const available = raw.items.filter((i) => i.status === 'available')
  const liveMatching = available.filter((i) => matchItem(i, c))
  const weekSwaps = swaps.filter((s) => now - s.at <= WEEK)
  const weekMatching = weekSwaps.filter(swapMatches)
  const monthMatching = swaps.filter((s) => now - s.at <= MONTH && swapMatches(s))

  // ----- Beck: live matches on the floor (the viewer's own pieces are not traded with themselves)
  const matches: BeckMatch[] = []
  for (const tag of floor.directory) {
    const it = itemById.get(tag.id)
    if (!it || it.status !== 'available') continue
    const m = matchItem(it, c)
    if (!m) continue
    const inArea = !!yourHood && tag.owner.neighborhood === yourHood
    matches.push({ item: tag, score: Math.round((m.score + (inArea ? 1.5 : 0) + (tag.owner.online ? 0.5 : 0)) * 10) / 10, reasons: m.reasons, inArea })
  }
  matches.sort((x, y) => y.score - x.score || y.item.createdAt - x.item.createdAt)

  const nameText = (q.item || q.text || q.description).slice(0, 60)
  const fitMicro = (q.micro as MicroId) || c.placedMicro || (liveMatching[0]?.micro ?? null)
  const fit = fitMicro
    ? { category: getMicro(fitMicro)!.category as CategoryId, micro: fitMicro, matched: true }
    : q.category
      ? null
      : nameText && classifyItem(nameText).matched ? { ...classifyItem(nameText) } : null
  const fitCat = (fit?.category ?? (q.category as CategoryId) ?? null) as CategoryId | null
  const catStat = fitCat ? floor.stats.categories.find((s) => s.category === fitCat) : undefined
  const pairsWith = fit ? pairsFor(fit.micro).slice(0, 4).map(([m, n]) => ({ micro: m as MicroId, n })) : []

  const where = fit && fit.matched ? getCategory(fit.category)?.name + ' › ' + getMicro(fit.micro)?.name : fitCat ? getCategory(fitCat)?.name : null
  const headline = matches.length
    ? 'Beck found ' + matches.length + ' piece' + (matches.length === 1 ? '' : 's') + ' up for trade now' + (where ? ' that fit ' + where : '') + '.'
    : 'Beck has nothing on the floor matching that right now' + (where ? ' (it fits ' + where + ')' : '') + '. Nothing is made up — list yours or check back, and the Wanted Board will hold it for you.'

  // ----- Becka: brand
  const brandName = c.brandWant
  let brand: BrandRead | null = null
  let brandNote: string | null = null
  if (brandName) {
    const bl = available.filter((i) => brandHit(i, brandName))
    const bs = swaps.filter((s) => brandHit(s.a, brandName) || brandHit(s.b, brandName))
    const exact = (nm: string) => nm
    const spells = bl[0] ? (brandOf(bl[0]) || exact(brandName)) : brandName
    if (!bl.length && !bs.length) {
      brandNote = 'No real community data on ' + brandName + ' yet — nothing listed and no completed swaps. Becka will not guess.'
    } else {
      const tradedFor = bs.filter((s) => now - s.at <= MONTH).slice(0, 5).map((s) =>
        brandHit(s.a, brandName) ? { gave: s.a.title, got: s.b.title, at: s.at } : { gave: s.b.title, got: s.a.title, at: s.at })
      brand = {
        name: spells,
        live: bl.length,
        traders: new Set(bl.map((i) => i.ownerId)).size,
        value: range(bl.map((i) => i.valueRef)),
        swapsWeek: bs.filter((s) => now - s.at <= WEEK).length,
        swapsMonth: bs.filter((s) => now - s.at <= MONTH).length,
        tradedFor,
        areas: [...new Set(bl.map((i) => hoodOf(i.ownerId)).filter((h): h is NeighborhoodId => !!h))],
      }
    }
  } else if (!q.brand) {
    brandNote = knownBrands.length
      ? 'No brand given. Add one (or name it in the item) and Becka reads that brand\'s listings and swaps.'
      : 'No listing on the floor carries a brand yet, so there is no brand read — honestly.'
  }

  // ----- Becka: value refs (trade-only tallies)
  const weekValues: number[] = []
  const monthValues: number[] = []
  for (const s of weekMatching) for (const i of matchedSides(s)) weekValues.push(i.valueRef)
  for (const s of monthMatching) for (const i of matchedSides(s)) monthValues.push(i.valueRef)
  const value = { live: range(liveMatching.map((i) => i.valueRef)), week: range(weekValues), month: range(monthValues) }

  // ----- Becka: community snapshot
  const openOffers = raw.offers.filter((o) => o.status === 'open')
  const openMatching = openOffers.filter((o) => {
    const a = itemById.get(o.fromItemId)
    const b = itemById.get(o.toItemId)
    return (!!a && !!matchItem(a, c)) || (!!b && !!matchItem(b, c))
  })
  const microStat = fit ? floor.stats.micros.find((m) => m.micro === fit.micro) : undefined
  const community = {
    onFloor: available.length,
    matchingLive: liveMatching.length,
    openOffers: openOffers.length,
    openOffersMatching: openMatching.length,
    swapsToday: swaps.filter((s) => now - s.at <= DAY).length,
    swapsWeek: weekSwaps.length,
    swapsWeekMatching: weekMatching.length,
    tradersOnline: floor.counts.tradersOnline,
    likelihood: catStat?.likelihood ?? null,
    likelihoodScope: catStat ? (getCategory(catStat.category)?.name ?? '') : 'the floor',
    resolvedOffers: catStat?.resolvedOffers ?? 0,
  }

  // ----- Becka: area to area
  const inHood = (h: NeighborhoodId) => (i: Item) => hoodOf(i.ownerId) === h
  const areas: AreaRead[] = []
  for (const n of NEIGHBORHOODS) {
    const h = n.id as NeighborhoodId
    const liveAll = available.filter(inHood(h)).length
    const liveM = liveMatching.filter(inHood(h))
    const swapsAll = weekSwaps.filter((s) => s.ha === h || s.hb === h)
    const swapsM = weekMatching.filter((s) => s.ha === h || s.hb === h)
    const values = [
      ...liveM.map((i) => i.valueRef),
      ...swapsM.flatMap((s) => matchedSides(s).filter((i) => hoodOf(i.ownerId) === h).map((i) => i.valueRef)),
    ]
    const yours = h === yourHood
    if (!liveAll && !swapsAll.length && !yours) continue
    areas.push({
      neighborhood: h, yours, liveAll, liveMatching: liveM.length, swapsWeekAll: swapsAll.length, swapsWeekMatching: swapsM.length,
      value: range(values), pairs: swapsM.slice(0, 3).map(toRead),
    })
  }
  areas.sort((x, y) => Number(y.yours) - Number(x.yours) || (y.liveMatching + y.swapsWeekMatching) - (x.liveMatching + x.swapsWeekMatching) || (y.liveAll + y.swapsWeekAll) - (x.liveAll + x.swapsWeekAll))

  const notes: string[] = []
  if (!liveMatching.length && !weekMatching.length) notes.push('No live listing and no completed swap this week matches that, so Becka has no price or pairing read for it.')
  else if (!weekMatching.length) notes.push('Nothing like it has completed a swap this week, so there is no "what it traded for" read yet.')
  if (!areas.length) notes.push('No neighborhood has any activity yet.')
  if (yourHood && !areas.find((a) => a.yours && (a.liveAll || a.swapsWeekAll))) notes.push('Nothing live or swapped in ' + NEIGHBORHOODS.find((n) => n.id === yourHood)?.name + ' yet.')

  const searched = ([
    q.item && 'item', q.text && 'text', q.category && 'category', q.micro && 'micro category', q.brand && 'brand', q.size && 'size', q.weight && 'weight', q.description && 'description', q.area && 'area',
  ] as (string | '')[]).filter(Boolean) as string[]

  return {
    query: q,
    searched,
    fit: fit ? { category: fit.category as CategoryId, micro: fit.micro as MicroId, matched: !!fit.matched } : null,
    beck: { headline, matches: matches.slice(0, 12), totalMatches: matches.length, liveMatching: liveMatching.length, pairsWith },
    becka: { brand, brandNote, value, thisWeek: weekMatching.slice(0, 8).map(toRead), thisWeekCount: weekMatching.length, community, areas, notes },
  }
}
