// Beck & Becka Trade Read: pure functions over the live floor payload (client and server share them).
// Value refs are trade-only tallies. The go-through percentage is the real accept rate of answered offers in the same
// value-gap band — it is never invented: with fewer than MIN_ANSWERED answered offers it stays empty and says so.
import type { CategoryId } from './catalog'
import { getCategory, getMicro } from './catalog'
import type { PlatformCounts, PlatformPeriod, PlatformWindow, ChoiceBands, ChoiceRead, ChoiceRow, DropLinkStats, FullTradeTime, GapBand, ItemTag, QueueView, StampType, TimeStat, TimingSample, TradeBands, TradeRead, TradeTimeStats, TradeUpRead, TradeUpRow, ValueBaselines } from './types'
import { SLOT_MINUTES } from './queue'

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

// ---------- Full-trade time & choice percentages: strictly real completed / answered trades, never invented ----------
const round2 = (n: number) => Math.round(n * 100) / 100
const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}
function statOf(ms: number[]): TimeStat {
  if (!ms.length) return { n: 0, avgMinutes: null, medianMinutes: null }
  return { n: ms.length, avgMinutes: round2(ms.reduce((a, b) => a + b, 0) / ms.length / 60000), medianMinutes: round2(median(ms) / 60000) }
}
/** Actual full-trade time (offer / drop start to completed swap or handoff) overall, per category and per handoff mode. */
export function tradeTimeStats(samples: TimingSample[]): TradeTimeStats {
  const cats: Record<string, number[]> = {}
  const modes: Record<string, number[]> = {}
  for (const s of samples) { (cats[s.category] ??= []).push(s.ms); (modes[s.mode] ??= []).push(s.ms) }
  return {
    overall: statOf(samples.map((s) => s.ms)),
    byCategory: Object.fromEntries(Object.entries(cats).map(([k, v]) => [k, statOf(v)])),
    byMode: Object.fromEntries(Object.entries(modes).map(([k, v]) => [k, statOf(v)])),
  }
}

/** Minutes, seconds or hours — "42 sec", "14 min", "1h 20m". */
export function fmtDuration(ms: number) {
  const sec = Math.max(0, Math.round(ms / 1000))
  if (sec < 60) return sec + ' sec'
  const min = Math.round(sec / 60)
  if (min < 60) return min + ' min'
  const h = Math.floor(min / 60)
  const m = min % 60
  return m ? h + 'h ' + m + 'm' : h + 'h'
}
export const fmtMinutes = (min: number) => fmtDuration(min * 60000)

/** Live Digital Queue wait on one item / drop: active tickets x 8-minute turns, or 0 with no line. */
export function queueWaitFor(queue: QueueView | null | undefined, scope: 'item' | 'drop', targetId: string | null | undefined) {
  if (!queue || !targetId) return 0
  const line = queue.lines.find((l) => l.scope === scope && l.targetId === targetId)
  return line ? line.tickets.length * (line.slotMinutes || SLOT_MINUTES) : 0
}

export const MIN_TIME_SAMPLES = 3

/**
 * Full-Trade Time for one trade: the median of the most specific group of real completed trades (category + handoff mode,
 * then mode, then category, then the whole floor) with at least 3 samples — or all of them when fewer exist — plus the live queue wait.
 * With no completed trade yet the estimate is null and the note says so; nothing is made up.
 */
export function fullTradeTime(input: { samples: TimingSample[]; category?: string | null; mode?: StampType | null; queueWaitMinutes?: number }): FullTradeTime {
  const { samples } = input
  const q = input.queueWaitMinutes ?? 0
  const cat = input.category ?? null
  const mode = input.mode ?? null
  const groups: { scope: NonNullable<FullTradeTime['scope']>; label: string; rows: TimingSample[] }[] = []
  if (cat && mode) groups.push({ scope: 'category-mode', label: (getCategory(cat)?.name ?? cat) + ' · ' + mode, rows: samples.filter((s) => s.category === cat && s.mode === mode) })
  if (mode) groups.push({ scope: 'mode', label: mode, rows: samples.filter((s) => s.mode === mode) })
  if (cat) groups.push({ scope: 'category', label: getCategory(cat)?.name ?? cat, rows: samples.filter((s) => s.category === cat) })
  groups.push({ scope: 'floor', label: 'the whole floor', rows: samples })
  const pick = groups.find((g) => g.rows.length >= MIN_TIME_SAMPLES) ?? (samples.length ? groups[groups.length - 1] : null)
  if (!pick || !pick.rows.length) {
    return {
      actualAvgMinutes: null,
      actualMedianMinutes: null,
      sampleCount: 0,
      scope: null,
      scopeLabel: null,
      queueWaitMinutes: q,
      estimatedMinutes: null,
      note: q > 0 ? 'No completed swaps yet — live queue wait is ' + q + ' min (' + SLOT_MINUTES + ' min per turn)' : 'No completed swaps yet — live queue turn is ' + SLOT_MINUTES + ' min',
    }
  }
  const st = statOf(pick.rows.map((r) => r.ms))
  const est = round2(st.medianMinutes! + q)
  return {
    actualAvgMinutes: st.avgMinutes,
    actualMedianMinutes: st.medianMinutes,
    sampleCount: st.n,
    scope: pick.scope,
    scopeLabel: pick.label,
    queueWaitMinutes: q,
    estimatedMinutes: est,
    note: 'Median of ' + st.n + ' real completed swap' + (st.n === 1 ? '' : 's') + ' (' + pick.label + ')' + (q > 0 ? ' + ' + q + ' min live queue wait' : ' · no line right now') + '.',
  }
}

const pctOf = (a: number, b: number) => Math.round((a / b) * 100)
/**
 * Real decision percentages for a trade in a value-gap band: of answered offers (first response by the other trader), the share
 * accepted / countered / declined; and of accepted offers, the share that finished the full handoff. Numeric once there are
 * at least 3 real answered offers (3 accepted offers for the swap %); this category first, then the whole floor.
 */
export function choiceRead(bands: ChoiceBands | undefined, band: GapBand, category: string | null | undefined): ChoiceRead {
  const catRow: ChoiceRow | undefined = category ? bands?.byCategory[category]?.[band] : undefined
  const allRow: ChoiceRow | undefined = bands?.all[band]
  const catName = category ? getCategory(category)?.name ?? null : null
  const zero: ChoiceRow = { answered: 0, accepted: 0, countered: 0, declined: 0, swapAccepted: 0, swapCompleted: 0 }
  const aRow = catRow && catRow.answered >= MIN_ANSWERED ? catRow : allRow && allRow.answered >= MIN_ANSWERED ? allRow : null
  const aScope: ChoiceRead['scope'] = aRow ? (aRow === catRow ? 'category' : 'floor') : null
  const sRow = catRow && catRow.swapAccepted >= MIN_ANSWERED ? catRow : allRow && allRow.swapAccepted >= MIN_ANSWERED ? allRow : null
  const sScope: ChoiceRead['swapScope'] = sRow ? (sRow === catRow ? 'category' : 'floor') : null
  const shown = aRow ?? allRow ?? zero
  const swapShown = sRow ?? allRow ?? zero
  const where = (s: 'category' | 'floor' | null) => (s === 'category' && catName ? 'in ' + catName : 'across the floor')
  const parts: string[] = []
  parts.push(aRow ? 'Based on ' + aRow.answered + ' real answered offers ' + where(aScope) + ' with a ' + BAND_LABEL[band] + '.' : shown.answered + ' answered offer' + (shown.answered === 1 ? '' : 's') + ' so far — a % shows at ' + MIN_ANSWERED + '.')
  parts.push(sRow ? sRow.swapCompleted + ' of ' + sRow.swapAccepted + ' accepted offers finished the full swap.' : swapShown.swapAccepted + ' accepted offer' + (swapShown.swapAccepted === 1 ? '' : 's') + ' so far — full-swap % shows at ' + MIN_ANSWERED + '.')
  return {
    scope: aScope,
    answered: shown.answered,
    acceptPct: aRow ? pctOf(aRow.accepted, aRow.answered) : null,
    counterPct: aRow ? pctOf(aRow.countered, aRow.answered) : null,
    declinePct: aRow ? pctOf(aRow.declined, aRow.answered) : null,
    swapScope: sScope,
    swapAccepted: swapShown.swapAccepted,
    swapCompleted: swapShown.swapCompleted,
    completedSwapPct: sRow ? pctOf(sRow.swapCompleted, sRow.swapAccepted) : null,
    need: MIN_ANSWERED,
    note: parts.join(' '),
  }
}

/** Drop / Sample-Sale link accept rate: accepted links of all links answered (accepted or passed); numeric from 3 real answers. */
export function dropLinkRead(stats: DropLinkStats | undefined, samples: TimingSample[], dropMode: 'drop' | 'sample-sale' | null = null) {
  const answered = (stats?.accepted ?? 0) + (stats?.passed ?? 0)
  const rows = samples.filter((s) => (dropMode === 'sample-sale' ? s.mode === 'Sample-Sale Drop' : dropMode === 'drop' ? s.mode === 'Drop' : s.mode === 'Drop' || s.mode === 'Sample-Sale Drop'))
  const time = fullTradeTime({ samples: rows })
  return {
    answered,
    acceptPct: answered >= MIN_ANSWERED ? pctOf(stats!.accepted, answered) : null,
    completed: stats?.done ?? 0,
    time,
    note: answered >= MIN_ANSWERED ? stats!.accepted + ' of ' + answered + ' real links accepted' : answered + ' answered link' + (answered === 1 ? '' : 's') + ' so far',
  }
}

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
  timing?: TimingSample[]
  choices?: ChoiceBands
  queue?: QueueView | null
  mode?: StampType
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
    time: fullTradeTime({ samples: input.timing ?? [], category: get.category, mode: input.mode ?? 'Floor Swap', queueWaitMinutes: queueWaitFor(input.queue, 'item', get.id) }),
    choices: choiceRead(input.choices, band, get.category),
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

// ---------- Platform Trades & Traders counter: strictly real timestamps in America/New_York, 0 when nothing happened ----------
export interface PlatformInput {
  traders: { id: string; joinedAt: number; verified: boolean; business: boolean }[]
  items: { ownerId: string; at: number }[]
  offers: { fromId: string; at: number }[]
  /** Every completed trade (completed offer, Clear-Out lot swap, Drop swap) with both traders. */
  trades: { at: number; ids: string[] }[]
}
const NY_TZ = 'America/New_York'
const NY_PARTS = new Intl.DateTimeFormat('en-US', { timeZone: NY_TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
function nyParts(ts: number) {
  const p: Record<string, number> = {}
  for (const x of NY_PARTS.formatToParts(new Date(ts))) if (x.type !== 'literal') p[x.type] = Number(x.value)
  return { y: p.year, m: p.month, d: p.day, h: p.hour, mi: p.minute, s: p.second }
}
const nyOffset = (ts: number) => {
  const p = nyParts(ts)
  return Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s) - Math.floor(ts / 1000) * 1000
}
/** UTC ms of midnight America/New_York on the given calendar date (month 1-12, days may overflow). */
export function nyMidnight(y: number, m: number, d: number) {
  const base = Date.UTC(y, m - 1, d)
  let t = base - nyOffset(base)
  t = base - nyOffset(t)
  return t
}
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const pad2 = (n: number) => String(n).padStart(2, '0')

function periodOf(input: PlatformInput, from: number, to: number): PlatformWindow {
  const inside = (at: number) => at >= from && at < to
  const active = new Set<string>()
  const joined = new Set<string>()
  for (const t of input.traders) if (inside(t.joinedAt)) { joined.add(t.id); active.add(t.id) }
  let itemsListed = 0
  for (const i of input.items) if (inside(i.at)) { itemsListed++; active.add(i.ownerId) }
  let offersSent = 0
  for (const o of input.offers) if (inside(o.at)) { offersSent++; active.add(o.fromId) }
  let trades = 0
  for (const x of input.trades) if (inside(x.at)) { trades++; for (const id of x.ids) active.add(id) }
  return { trades, tradersActive: active.size, tradersJoined: joined.size, itemsListed, offersSent }
}
const slim = (label: string, w: PlatformWindow, date?: string): PlatformPeriod => ({ label, ...(date ? { date } : {}), trades: w.trades, tradersJoined: w.tradersJoined, tradersActive: w.tradersActive, itemsListed: w.itemsListed })

export function platformCounts(input: PlatformInput, now: number): Omit<PlatformCounts, "safeHandoffs" | "foundingTotal" | "foundingClaimed" | "foundingRemaining"> {
  const DAY = 86_400_000
  const n = nyParts(now)
  const todayStart = nyMidnight(n.y, n.m, n.d)
  const end = now + 1
  const win = (from: number, label: string, note: string) => ({ ...periodOf(input, from, end), label, note })
  const daily: PlatformPeriod[] = []
  for (let k = 6; k >= 0; k--) {
    const s = nyMidnight(n.y, n.m, n.d - k)
    const e = k === 0 ? end : nyMidnight(n.y, n.m, n.d - k + 1)
    const p = nyParts(s + 12 * 3_600_000)
    const label = k === 0 ? 'Today' : k === 1 ? 'Yesterday' : new Intl.DateTimeFormat('en-US', { timeZone: NY_TZ, weekday: 'short', month: 'short', day: 'numeric' }).format(new Date(s + 12 * 3_600_000))
    daily.push(slim(label, periodOf(input, s, e), p.y + '-' + pad2(p.m) + '-' + pad2(p.d)))
  }
  const weekly: PlatformPeriod[] = []
  for (let k = 3; k >= 0; k--) {
    const to = k === 0 ? end : now - k * 7 * DAY
    const from = now - (k + 1) * 7 * DAY
    weekly.push(slim(k === 0 ? 'Last 7 days' : k === 1 ? '7–14 days ago' : (k * 7) + '–' + ((k + 1) * 7) + ' days ago', periodOf(input, from, to)))
  }
  const monthly: PlatformPeriod[] = []
  for (let k = 5; k >= 0; k--) {
    const s = nyMidnight(n.y, n.m - k, 1)
    const e = k === 0 ? end : nyMidnight(n.y, n.m - k + 1, 1)
    const p = nyParts(s + 12 * 3_600_000)
    monthly.push(slim(MON[p.m - 1] + ' ' + p.y, periodOf(input, s, e)))
  }
  return {
    asOf: now,
    timeZone: NY_TZ,
    tradersTotal: input.traders.length,
    tradersVerified: input.traders.filter((t) => t.verified).length,
    businessesTotal: input.traders.filter((t) => t.business).length,
    individualsTotal: input.traders.filter((t) => !t.business).length,
    windows: {
      today: win(todayStart, 'Today', 'Since midnight New York time'),
      week: win(now - 7 * DAY, 'This week', 'Last 7 days'),
      month: win(now - 30 * DAY, 'This month', 'Last 30 days'),
      all: win(0, 'All time', 'Since Evenzo began'),
    },
    daily,
    weekly,
    monthly,
  }
}
