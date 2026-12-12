// Beck (Trade Search & Matching Expert) and Becka (Deep Trade Intelligence Expert).
// Everything here is computed from real listings, offers and completed swaps. Nothing is generated, guessed or priced:
// value refs are trade-only tallies. Where the floor has no data, the result says so.
import {
  CATEGORIES,
  CONDITIONS,
  isExpired,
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
import { brandCategories } from './brand-directory'
import { guideSummary } from './value-guide'
import { FloorError, expertDropTags, getFloor, pairsFor, rawExpertData, type Item } from './store'
import { bandLabel, bandOf, FAIR_PCT, gapPctOf, MIN_ANSWERED, tradeUpPaths } from './traderead'
import type { AreaRead, BeckMatch, BeckValueMatch, ExpertId, GapBand, SwapVia, BrandRead, SwapRead, SwapSideRead, TradeExpertsResult, TradeQuery, ValueRange } from './types'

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

export function cleanQuery(raw: unknown, allowEmpty = false): TradeQuery {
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
    fitNotes: s('fitNotes', 200),
    valueRef: s('valueRef', 8),
    myItemId: s('myItemId', 60),
    model: s('model', 60),
    year: s('year', 4),
    itemType: s('itemType', 40),
    condition: s('condition', 20),
  }
  if (q.year && !/^\d{4}$/.test(q.year)) throw new FloorError('Year must be a 4-digit year like 2019')
  if (q.condition && !(CONDITIONS as readonly string[]).includes(q.condition)) throw new FloorError('Unknown condition')
  if (q.valueRef && !/^\d{1,6}$/.test(q.valueRef)) throw new FloorError('Your value ref must be a whole number')
  if (q.category && !isCategoryId(q.category)) throw new FloorError('Unknown category')
  if (q.micro) {
    const m = getMicro(q.micro)
    if (!m) throw new FloorError('Unknown micro category')
    if (q.category && m.category !== q.category) throw new FloorError('That micro category is not in that category')
    q.category = m.category
  }
  if (q.area && !isNeighborhoodId(q.area)) throw new FloorError('Unknown area')
  if (!allowEmpty && !q.text && !q.item && !q.category && !q.micro && !q.brand && !q.size && !q.weight && !q.description && !q.fitNotes && !q.model && !q.year && !q.itemType && !q.condition) {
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
  const free = [...new Set(terms(q.item + ' ' + q.text + ' ' + q.description + ' ' + (q.fitNotes ?? '')))]
  const nameText = (q.item || q.text || q.description).slice(0, 60)
  const placed = !q.micro && nameText ? classifyItem(nameText) : null
  let brandWant = q.brand
  if (!brandWant) {
    const hay = ' ' + norm(q.item + ' ' + q.text + ' ' + q.description) + ' '
    brandWant = knownBrands.find((b) => hay.includes(' ' + norm(b) + ' ')) ?? ''
    // Not on the floor yet? Beck & Becka still know every brand in the All-Categories Brand Directory.
    if (!brandWant) brandWant = brandCategories(q.item + ' ' + q.text + ' ' + q.description)[0]?.brand ?? ''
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
  if (q.condition) {
    if (i.condition !== q.condition) return null
    score += 1
    reasons.push('condition ' + i.condition)
  }
  if (q.model) {
    const need = terms(q.model)
    const have = new Set(terms((i.model ?? '') + ' ' + i.title))
    if (!need.every((w) => have.has(w))) return null
    score += 3
    reasons.push('model ' + (i.model || q.model))
  }
  if (q.year) {
    if (!(i.year ? i.year === q.year : norm(i.title).split(' ').includes(q.year))) return null
    score += 2
    reasons.push('year ' + q.year)
  }
  if (q.itemType) {
    const need = terms(q.itemType)
    const have = new Set(terms([i.itemType ?? '', getMicro(i.micro)?.name ?? '', i.title].join(' ')))
    if (!need.some((w) => have.has(w))) return null
    score += 2
    reasons.push('type ' + (i.itemType || q.itemType))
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
    const hay = new Set(terms([i.title, i.brand ?? '', i.model ?? '', i.itemType ?? '', i.year ?? '', i.condition, i.story, i.fitNotes ?? '', getMicro(i.micro)?.name ?? '', getCategory(i.category)?.name ?? ''].join(' ')))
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

type Via = SwapVia
interface Swap {
  at: number
  a: Item
  b: Item
  ha: NeighborhoodId
  hb: NeighborhoodId
  via: Via
  dropTitle: string | null
}

export function tradeExperts(viewerId: string | null, rawQuery: unknown, expert: ExpertId = 'both'): TradeExpertsResult {
  const q = cleanQuery(rawQuery, expert === 'becka')
  const floor = getFloor(viewerId)
  const raw = rawExpertData()
  const now = floor.serverTime
  const itemById = new Map(raw.items.map((i) => [i.id, i]))
  const hoodOf = (traderId: string) => raw.traders.get(traderId)?.neighborhood as NeighborhoodId | undefined
  const knownBrands = [...new Set(raw.items.map(brandOf).filter(Boolean))]
  const c = buildCtx(q, knownBrands)
  const myHood = (floor.me?.neighborhood ?? null) as NeighborhoodId | null
  const yourHood = (isNeighborhoodId(q.area) ? q.area : myHood) as NeighborhoodId | null
  const dropById = new Map(raw.drops.map((d) => [d.id, d]))

  // Completed floor swaps (both sides).
  const swaps: Swap[] = raw.offers
    .filter((o) => o.status === 'accepted' && o.completedAt)
    .map((o): Swap | null => {
      const a = itemById.get(o.fromItemId)
      const b = itemById.get(o.toItemId)
      const ha = hoodOf(o.fromId)
      const hb = hoodOf(o.toId)
      return a && b && ha && hb ? { at: o.completedAt as number, a, b, ha, hb, via: 'floor', dropTitle: null } : null
    })
    .filter((x): x is Swap => !!x)

  // Completed Drop / Sample-Sale Drop links: each trader gave one piece and got one. A 2-trader chain has the same
  // pair twice, so pairs are de-duplicated per drop.
  for (const d of raw.drops) {
    const seen = new Set<string>()
    for (const l of d.links) {
      if (!l.doneAt) continue
      const key = [l.giveItemId, l.getItemId].sort().join('|')
      if (seen.has(key)) continue
      seen.add(key)
      const a = itemById.get(l.giveItemId)
      const b = itemById.get(l.getItemId)
      const ha = hoodOf(l.traderId)
      const hb = hoodOf(l.fromId)
      if (a && b && ha && hb) swaps.push({ at: l.doneAt, a, b, ha, hb, via: d.type, dropTitle: d.title })
    }
  }
  swaps.sort((x, y) => y.at - x.at)
  const isDrop = (s: Swap) => s.via !== 'floor'

  const side = (i: Item, h: NeighborhoodId): SwapSideRead => ({
    title: i.title, brand: i.brand ?? null, neighborhood: h, valueRef: i.valueRef, matched: !!matchItem(i, c),
  })
  const toRead = (s: Swap): SwapRead => ({ at: s.at, a: side(s.a, s.ha), b: side(s.b, s.hb), via: s.via, dropTitle: s.dropTitle })
  const swapMatches = (s: Swap) => !!matchItem(s.a, c) || !!matchItem(s.b, c)
  const matchedSides = (s: Swap) => [matchItem(s.a, c) ? s.a : null, matchItem(s.b, c) ? s.b : null].filter((x): x is Item => !!x)

  // Live pieces: floor listings plus pieces entered in active / upcoming / open Drops.
  const available = raw.items.filter((i) => i.status === 'available' && !isExpired(i.expiresOn) && (!i.heldDropId || (dropById.get(i.heldDropId) && dropById.get(i.heldDropId)!.status !== 'closed')))
  const inDropItem = (i: Item) => !!i.heldDropId && !!dropById.get(i.heldDropId) && dropById.get(i.heldDropId)!.status !== 'closed'
  const liveMatching = available.filter((i) => matchItem(i, c))
  const weekSwaps = swaps.filter((s) => now - s.at <= WEEK)
  const weekMatching = weekSwaps.filter(swapMatches)
  const monthSwaps = swaps.filter((s) => now - s.at <= MONTH)
  const monthMatching = monthSwaps.filter(swapMatches)

  // ----- Beck: live matches on the floor and in Drops (the viewer's own pieces are not traded with themselves)
  const yourRef = (() => {
    if (q.myItemId) {
      const mine = floor.myItems.find((i) => i.id === q.myItemId)
      if (mine) return { ref: mine.valueRef, title: mine.title as string | null }
    }
    const n = Number(q.valueRef)
    return q.valueRef && Number.isFinite(n) && n > 0 ? { ref: Math.round(n), title: null } : null
  })()
  const bands = floor.valueRead.bands
  const likelihoodFor = (band: GapBand, category: CategoryId) => {
    const catRow = bands.byCategory[category]?.[band]
    const allRow = bands.all[band]
    if (catRow && catRow.answered >= MIN_ANSWERED) return { pct: Math.round((catRow.accepted / catRow.answered) * 100), answered: catRow.answered, accepted: catRow.accepted, scope: getCategory(category)?.name ?? 'this category' }
    if (allRow.answered >= MIN_ANSWERED) return { pct: Math.round((allRow.accepted / allRow.answered) * 100), answered: allRow.answered, accepted: allRow.accepted, scope: 'the floor' }
    return { pct: null, answered: allRow.answered, accepted: allRow.accepted, scope: 'the floor' }
  }
  const dropInfo = (i: { inDrop: { id: string; title: string } | null }): BeckMatch['drop'] => {
    if (!i.inDrop) return null
    const d = dropById.get(i.inDrop.id)
    return { id: i.inDrop.id, title: i.inDrop.title, type: d ? d.type : 'drop', status: d?.status ?? 'open' }
  }

  const matches: BeckMatch[] = []
  const pool = [...floor.directory, ...expertDropTags(viewerId)]
  const seenIds = new Set<string>()
  for (const tag of pool) {
    if (seenIds.has(tag.id)) continue
    seenIds.add(tag.id)
    const it = itemById.get(tag.id)
    if (!it || it.status !== 'available') continue
    const m = matchItem(it, c)
    if (!m) continue
    const inArea = !!yourHood && tag.owner.neighborhood === yourHood
    let value: BeckMatch['value'] = null
    if (yourRef) {
      const gapPct = gapPctOf(yourRef.ref, tag.valueRef)
      const band = bandOf(gapPct)
      value = { gapPct, band, likelihood: likelihoodFor(band, tag.category).pct }
    }
    matches.push({ item: tag, score: Math.round((m.score + (inArea ? 1.5 : 0) + (tag.owner.online ? 0.5 : 0)) * 10) / 10, reasons: m.reasons, inArea, drop: dropInfo(tag), value })
  }
  matches.sort((x, y) => y.score - x.score || (yourRef ? (x.value!.gapPct - y.value!.gapPct) : 0) || y.item.createdAt - x.item.createdAt)
  const dropMatches = matches.filter((m) => m.drop).length
  // "What you could trade up for": real live floor / Drop pieces valued ~15%–55% above your item's value ref.
  const tradeUp = yourRef
    ? tradeUpPaths({ yourRef: yourRef.ref, yourTitle: yourRef.title, pool: pool.filter((t) => t.id !== q.myItemId), bands, dropOf: (t) => dropInfo(t) })
    : null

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
  const floorN = matches.length - dropMatches
  const headline = matches.length
    ? 'Beck found ' + matches.length + ' piece' + (matches.length === 1 ? '' : 's') + ' up for trade now' + (where ? ' that fit ' + where : '') + (dropMatches ? ' — ' + floorN + ' on the floor, ' + dropMatches + ' entered in Drops' : '') + '.'
    : 'Beck has nothing on the floor or in Drops matching that right now' + (where ? ' (it fits ' + where + ')' : '') + '. Nothing is made up — list yours or check back, and the Wanted Board will hold it for you.'

  // Beck: trade-value match against your ref
  let valueMatch: BeckValueMatch | null = null
  let valueNote: string | null = null
  if (yourRef) {
    const closestM = [...matches].filter((m) => m.value).sort((a, b) => a.value!.gapPct - b.value!.gapPct)[0] ?? null
    const closest = closestM ? { itemId: closestM.item.id, title: closestM.item.title, theirRef: closestM.item.valueRef, gapPct: closestM.value!.gapPct, band: closestM.value!.band } : null
    const band: GapBand = closest ? closest.band : 'wide'
    const lk = likelihoodFor(band, (closestM?.item.category ?? fitCat ?? 'other') as CategoryId)
    const wide = !!closest && closest.band === 'wide'
    const closer = wide
      ? matches
          .filter((m) => m.value && m.value.gapPct < closest!.gapPct && m.value.gapPct <= FAIR_PCT)
          .sort((a, b) => a.value!.gapPct - b.value!.gapPct)
          .slice(0, 3)
          .map((m) => ({ id: m.item.id, title: m.item.title, valueRef: m.item.valueRef, gapPct: m.value!.gapPct, dropTitle: m.drop?.title ?? null }))
      : []
    const likelihoodNote = lk.pct !== null
      ? 'Go-through likelihood ' + lk.pct + '% — from ' + lk.answered + ' real answered offers (' + lk.accepted + ' accepted) with a ' + bandLabel(band) + ' across ' + lk.scope + '.'
      : 'Go-through likelihood: no percentage yet — only ' + lk.answered + ' of ' + MIN_ANSWERED + ' answered offers needed with a ' + bandLabel(band) + '. Beck does not make up history.'
    const summary = !closest
      ? 'No matching piece to compare your ref ' + yourRef.ref + ' against right now.'
      : 'Your ref ' + yourRef.ref + ' vs the closest match "' + closest.title + '" ref ' + closest.theirRef + ' — ' + bandLabel(closest.band) + ' (' + closest.gapPct + '% apart).' + (wide ? ' That gap is wide: look for something closer to your value.' : ' Worth an offer.')
    valueMatch = { yourRef: yourRef.ref, yourTitle: yourRef.title, closest, likelihood: closest ? lk.pct : null, likelihoodNote, wide, closer, summary }
  } else {
    valueNote = 'Add your item\'s value ref (or pick one of your items) and Beck reads how close each match is in trade value, how likely it is to go through, and what you could trade up for.'
  }

  // ----- Becka: brand
  const brandName = c.brandWant
  let brand: BrandRead | null = null
  let brandNote: string | null = null
  if (brandName) {
    const bl = available.filter((i) => brandHit(i, brandName))
    const bs = swaps.filter((s) => brandHit(s.a, brandName) || brandHit(s.b, brandName))
    const spells = bl[0] ? (brandOf(bl[0]) || brandName) : brandName
    if (!bl.length && !bs.length) {
      brandNote = 'No real community data on ' + brandName + ' yet — nothing listed on the floor or in Drops and no completed swaps. Becka will not guess.'
    } else {
      const tradedFor = bs.filter((s) => now - s.at <= MONTH).slice(0, 5).map((s) =>
        brandHit(s.a, brandName) ? { gave: s.a.title, got: s.b.title, at: s.at } : { gave: s.b.title, got: s.a.title, at: s.at })
      const liveDrops = bl.filter(inDropItem).length
      brand = {
        name: spells,
        live: bl.length,
        liveFloor: bl.length - liveDrops,
        liveDrops,
        traders: new Set(bl.map((i) => i.ownerId)).size,
        value: range(bl.map((i) => i.valueRef)),
        swapsWeek: bs.filter((s) => now - s.at <= WEEK).length,
        swapsMonth: bs.filter((s) => now - s.at <= MONTH).length,
        dropSwapsWeek: bs.filter((s) => isDrop(s) && now - s.at <= WEEK).length,
        dropSwapsMonth: bs.filter((s) => isDrop(s) && now - s.at <= MONTH).length,
        tradedFor,
        areas: [...new Set(bl.map((i) => hoodOf(i.ownerId)).filter((h): h is NeighborhoodId => !!h))],
      }
    }
  } else if (!q.brand) {
    brandNote = knownBrands.length
      ? 'No brand given. Add one (or name it in the item) and Becka reads that brand\'s listings, Drop entries and swaps.'
      : 'No listing on the floor or in Drops carries a brand yet, so there is no brand read — honestly.'
  }

  // ----- Becka: value refs (trade-only tallies)
  const vals = (list: Swap[]) => list.flatMap((s) => matchedSides(s).map((i) => i.valueRef))
  const liveDropM = liveMatching.filter(inDropItem)
  const value = {
    live: range(liveMatching.map((i) => i.valueRef)),
    liveFloor: range(liveMatching.filter((i) => !inDropItem(i)).map((i) => i.valueRef)),
    liveDrops: range(liveDropM.map((i) => i.valueRef)),
    week: range(vals(weekMatching)),
    weekFloor: range(vals(weekMatching.filter((s) => !isDrop(s)))),
    weekDrops: range(vals(weekMatching.filter(isDrop))),
    month: range(vals(monthMatching)),
    monthFloor: range(vals(monthMatching.filter((s) => !isDrop(s)))),
    monthDrops: range(vals(monthMatching.filter(isDrop))),
    sampleSale: range([
      ...liveMatching.filter((i) => inDropItem(i) && dropById.get(i.heldDropId!)!.type === 'sample-sale').map((i) => i.valueRef),
      ...vals(monthMatching.filter((s) => s.via === 'sample-sale')),
    ]),
  }

  // ----- Becka: community snapshot
  const openOffers = raw.offers.filter((o) => o.status === 'open')
  const openMatching = openOffers.filter((o) => {
    const a = itemById.get(o.fromItemId)
    const b = itemById.get(o.toItemId)
    return (!!a && !!matchItem(a, c)) || (!!b && !!matchItem(b, c))
  })
  const dropSwapsWeek = weekSwaps.filter(isDrop)
  const community = {
    onFloor: available.filter((i) => !inDropItem(i)).length,
    matchingLive: liveMatching.filter((i) => !inDropItem(i)).length,
    openOffers: openOffers.length,
    openOffersMatching: openMatching.length,
    swapsToday: swaps.filter((s) => now - s.at <= DAY).length,
    swapsWeek: weekSwaps.length,
    swapsWeekMatching: weekMatching.length,
    tradersOnline: floor.counts.tradersOnline,
    likelihood: catStat?.likelihood ?? null,
    likelihoodScope: catStat ? (getCategory(catStat.category)?.name ?? '') : 'the floor',
    resolvedOffers: catStat?.resolvedOffers ?? 0,
    inDrops: available.filter(inDropItem).length,
    inDropsMatching: liveDropM.length,
    dropSwapsWeek: dropSwapsWeek.length,
    dropSwapsWeekMatching: weekMatching.filter(isDrop).length,
    floorSwapsWeek: weekSwaps.length - dropSwapsWeek.length,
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
    const dropAll = swapsAll.filter(isDrop).length
    areas.push({
      neighborhood: h, yours, liveAll, liveMatching: liveM.length, swapsWeekAll: swapsAll.length, swapsWeekMatching: swapsM.length,
      value: range(values), pairs: swapsM.slice(0, 3).map(toRead),
      floorSwapsWeek: swapsAll.length - dropAll, dropSwapsWeek: dropAll,
    })
  }
  areas.sort((x, y) => Number(y.yours) - Number(x.yours) || (y.liveMatching + y.swapsWeekMatching) - (x.liveMatching + x.swapsWeekMatching) || (y.liveAll + y.swapsWeekAll) - (x.liveAll + x.swapsWeekAll))

  const notes: string[] = []
  if (!liveMatching.length && !weekMatching.length) notes.push('No live listing, Drop entry or completed swap this week matches that, so Becka has no value or pairing read for it.')
  else if (!weekMatching.length) notes.push('Nothing like it has completed a swap (floor or Drop) this week, so there is no "what it traded for" read yet.')
  if (!areas.length) notes.push('No neighborhood has any activity yet.')
  if (yourHood && !areas.find((a) => a.yours && (a.liveAll || a.swapsWeekAll))) notes.push('Nothing live or swapped in ' + NEIGHBORHOODS.find((n) => n.id === yourHood)?.name + ' yet.')

  const searched = ([
    q.item && 'item', q.text && 'text', q.category && 'category', q.micro && 'micro category', q.brand && 'brand', q.size && 'size', q.weight && 'weight', q.description && 'description', q.fitNotes && 'fit notes', q.area && 'area', q.model && 'model', q.year && 'year', q.itemType && 'type', q.condition && 'condition',
  ] as (string | '' | undefined)[]).filter(Boolean) as string[]

  const guideBase = guideSummary({ title: [q.item || q.text || '', q.itemType, q.model].filter(Boolean).join(' '), brand: q.brand, category: q.category, micro: q.micro })
  const guideBl = guideBase ? floor.valueRead.baselines.categories[guideBase.categoryId] : undefined
  const guide = guideBase ? { ...guideBase, floor: guideBl && guideBl.n > 0 ? { avg: guideBl.avg, n: guideBl.n } : null } : null
  return {
    expert,
    guide,
    query: q,
    searched,
    fit: fit ? { category: fit.category as CategoryId, micro: fit.micro as MicroId, matched: !!fit.matched } : null,
    beck: { headline, matches: matches.slice(0, 12), totalMatches: matches.length, liveMatching: liveMatching.length, pairsWith, dropMatches, valueMatch, valueNote, tradeUp },
    becka: { brand, brandNote, value, thisWeek: weekMatching.slice(0, 8).map(toRead), thisWeekCount: weekMatching.length, community, areas, notes },
  }
}
