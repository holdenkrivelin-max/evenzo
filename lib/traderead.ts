// Beck & Becka Trade Read: pure functions over the live floor payload (client and server share them).
// Value refs are trade-only tallies. The go-through percentage is the real accept rate of answered offers in the same
// value-gap band — it is never invented: with fewer than MIN_ANSWERED answered offers it stays empty and says so.
import type { CategoryId } from './catalog'
import { getCategory, getMicro } from './catalog'
import type { GapBand, ItemTag, TradeBands, TradeRead, TradeUpRead, TradeUpRow, ValueBaselines } from './types'

export const MIN_ANSWERED = 3
export const CLOSE_PCT = 20
export const FAIR_PCT = 40

export function gapPctOf(a: number, b: number) {
  const hi = Math.max(a, b)
  if (hi <= 0) return 0
  return Math.round((Math.abs(a - b) / hi) * 100)
}
export function bandOf(pct: number): GapBand {
  return pct <= CLOSE_PCT ? 'close' : pct <= FAIR_PCT ? 'fair' : 'wide'
}
const BAND_LABEL: Record<GapBand, string> = { close: 'close match', fair: 'a little apart', wide: 'wide gap' }
export const bandLabel = (b: GapBand) => BAND_LABEL[b]

export interface ReadSideInput {
  id: string | null
  title: string
  valueRef: number
  category: CategoryId | null
  micro?: string | null
}

export function tradeRead(input: {
  give: ReadSideInput
  get: ReadSideInput
  bands: TradeBands
  baselines: ValueBaselines
  mine: ItemTag[]
  floor: ItemTag[]
}): TradeRead {
  const { give, get, bands, baselines } = input
  const gap = Math.abs(give.valueRef - get.valueRef)
  const gapPct = gapPctOf(give.valueRef, get.valueRef)
  const band = bandOf(gapPct)
  const catName = get.category ? getCategory(get.category)?.name ?? null : null

  const dir = give.valueRef === get.valueRef ? 'Same ref' : give.valueRef > get.valueRef ? 'You would be giving the higher ref' : 'You would be getting the higher ref'
  const alignment = 'Your ref ' + give.valueRef + ' vs their ref ' + get.valueRef + ' — ' + BAND_LABEL[band] + ' (' + gapPct + '% apart). ' + dir + '.'

  const catRow = get.category ? bands.byCategory[get.category]?.[band] : undefined
  const allRow = bands.all[band]
  let likelihood: number | null = null
  let scope: 'category' | 'floor' | null = null
  let answered = catRow?.answered ?? 0
  let accepted = catRow?.accepted ?? 0
  if (catRow && catRow.answered >= MIN_ANSWERED) {
    scope = 'category'
    likelihood = Math.round((catRow.accepted / catRow.answered) * 100)
  } else if (allRow.answered >= MIN_ANSWERED) {
    scope = 'floor'
    answered = allRow.answered
    accepted = allRow.accepted
    likelihood = Math.round((allRow.accepted / allRow.answered) * 100)
  } else {
    answered = allRow.answered
    accepted = allRow.accepted
  }
  const likelihoodNote =
    likelihood !== null
      ? 'Based on ' + answered + ' real answered offers (' + accepted + ' accepted) with a ' + BAND_LABEL[band] + (scope === 'category' && catName ? ' in ' + catName : ' across the floor') + '.'
      : 'Not enough answered offers yet for a percentage (' + answered + ' of ' + MIN_ANSWERED + ' needed with a ' + BAND_LABEL[band] + '). Beck & Becka do not make up history — the value read above is the honest read.'

  const base = get.micro ? baselines.micros[get.micro] : undefined
  const baseCat = get.category ? baselines.categories[get.category] : undefined
  let baseline: TradeRead['baseline'] = null
  if (base && base.n >= 2 && get.micro) baseline = { scope: 'micro', name: getMicro(get.micro)?.name ?? '', ...base }
  else if (baseCat && baseCat.n >= 2 && catName) baseline = { scope: 'category', name: catName, ...baseCat }

  let closerMine: TradeRead['closerMine'] = null
  let closerFloor: TradeRead['closerFloor'] = []
  if (band === 'wide') {
    const better = input.mine
      .filter((i) => i.id !== give.id && i.status === 'available' && !i.inDrop)
      .map((i) => ({ i, g: gapPctOf(i.valueRef, get.valueRef) }))
      .filter((x) => x.g < gapPct)
      .sort((a, b) => a.g - b.g || b.i.createdAt - a.i.createdAt)[0]
    if (better) closerMine = { id: better.i.id, title: better.i.title, valueRef: better.i.valueRef, gapPct: better.g }
    closerFloor = input.floor
      .filter((i) => i.id !== get.id && i.status === 'available' && !i.inDrop)
      .map((i) => ({ item: i, gapPct: gapPctOf(give.valueRef, i.valueRef) }))
      .filter((x) => x.gapPct < gapPct && x.gapPct <= FAIR_PCT)
      .sort((a, b) => a.gapPct - b.gapPct || Number(b.item.category === get.category) - Number(a.item.category === get.category) || Number(b.item.owner.online) - Number(a.item.owner.online))
      .slice(0, 3)
  }
  return {
    give: { id: give.id, title: give.title, valueRef: give.valueRef },
    get: { id: get.id, title: get.title, valueRef: get.valueRef },
    gap,
    gapPct,
    band,
    alignment,
    likelihood,
    basis: { scope, answered, accepted, need: MIN_ANSWERED, categoryName: catName },
    likelihoodNote,
    baseline,
    closerMine,
    closerFloor,
  }
}

export const sideOf = (i: ItemTag): ReadSideInput => ({ id: i.id, title: i.title, valueRef: i.valueRef, category: i.category, micro: i.micro })

/** Real go-through rate for a value-gap band: this category's answered offers when there are enough, else the whole floor, else null. */
export function likelihoodFrom(bands: TradeBands, band: GapBand, category: CategoryId) {
  const catRow = bands.byCategory[category]?.[band]
  const allRow = bands.all[band]
  if (catRow && catRow.answered >= MIN_ANSWERED) return { pct: Math.round((catRow.accepted / catRow.answered) * 100), answered: catRow.answered, accepted: catRow.accepted, scope: getCategory(category)?.name ?? 'this category' }
  if (allRow.answered >= MIN_ANSWERED) return { pct: Math.round((allRow.accepted / allRow.answered) * 100), answered: allRow.answered, accepted: allRow.accepted, scope: 'the floor' }
  return { pct: null as number | null, answered: allRow.answered, accepted: allRow.accepted, scope: 'the floor' }
}

export const TRADE_UP_MIN = 15
export const TRADE_UP_MAX = 55

/** "What you could trade up for": live pieces valued about 15%–55% above your value ref, with the real gap and go-through %. */
export function tradeUpPaths(input: {
  yourRef: number
  yourTitle: string | null
  pool: ItemTag[]
  bands: TradeBands
  dropOf?: (i: ItemTag) => TradeUpRow['drop']
  limit?: number
}): TradeUpRead {
  const { yourRef, yourTitle, pool, bands } = input
  const lo = Math.ceil(yourRef * (1 + TRADE_UP_MIN / 100))
  const hi = Math.floor(yourRef * (1 + TRADE_UP_MAX / 100))
  const seen = new Set<string>()
  const rows: TradeUpRow[] = []
  for (const item of pool) {
    if (seen.has(item.id) || item.status !== 'available') continue
    seen.add(item.id)
    if (item.valueRef < lo || item.valueRef > hi) continue
    const gapPct = gapPctOf(yourRef, item.valueRef)
    const band = bandOf(gapPct)
    const lk = likelihoodFrom(bands, band, item.category)
    rows.push({
      item,
      upPct: Math.round(((item.valueRef - yourRef) / yourRef) * 100),
      gapPct,
      band,
      likelihood: lk.pct,
      likelihoodNote: lk.pct === null ? 'no go-through % yet (' + lk.answered + ' of ' + MIN_ANSWERED + ' answered offers needed)' : lk.pct + '% go-through from ' + lk.answered + ' real answered offers',
      drop: input.dropOf ? input.dropOf(item) : item.inDrop ? { id: item.inDrop.id, title: item.inDrop.title, type: 'drop', status: 'open' } : null,
    })
  }
  rows.sort((a, b) => (b.likelihood ?? -1) - (a.likelihood ?? -1) || a.gapPct - b.gapPct || Number(b.item.owner.online) - Number(a.item.owner.online))
  return {
    yourRef,
    yourTitle,
    lo,
    hi,
    rows: rows.slice(0, input.limit ?? 6),
    empty: rows.length ? null : 'Nothing up on the floor or in Drops is valued ' + lo + '–' + hi + ' (about ' + TRADE_UP_MIN + '%–' + TRADE_UP_MAX + '% above your ref ' + yourRef + ') right now. Nothing is made up — check back as new pieces go up.',
  }
}
