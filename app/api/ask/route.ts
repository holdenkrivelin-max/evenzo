import { NextResponse } from 'next/server'
import { CATEGORIES, classifyItem, getCategory, getMicro, getNeighborhood, type CategoryId, type MicroId } from '@/lib/catalog'
import { getFloor, pairsFor, ready } from '@/lib/store'
import type { FloorPayload, ItemTag } from '@/lib/types'
import { currentTraderId, errorResponse, readJson } from '@/lib/session'
import { tradeExperts } from '@/lib/experts'
import { bandLabel, fmtMinutes, sideOf, tradeRead } from '@/lib/traderead'
import type { TradeRead } from '@/lib/types'
import { knowledgeFor, knowledgeLine, knowledgeStats } from '@/lib/knowledge'
import { guideSummary } from '@/lib/value-guide'

// Beck & Becka read the live floor directly: every number below is computed from real listings and completed swaps.
// Where the floor has nothing yet they say so. Nothing is generated or guessed.

const pct = (n: number | null) => (n === null ? 'no read yet' : `${n}%`)
const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter((w) => w.length > 2)
const STOP = new Set(['what', 'whats', 'the', 'and', 'for', 'how', 'are', 'who', 'with', 'this', 'that', 'week', 'today', 'going', 'trading', 'trade', 'traded', 'moving', 'pairs', 'pair', 'fits', 'fit', 'where', 'does', 'right', 'now', 'most', 'top', 'any', 'have', 'has', 'about', 'tell', 'item', 'items', 'floor', 'evenzo', 'beck', 'becka'])

function findItems(floor: FloorPayload, q: string): ItemTag[] {
  const qw = words(q).filter((w) => !STOP.has(w))
  if (!qw.length) return []
  return [...floor.directory, ...floor.myItems]
    .map((i) => ({ i, n: words(i.title).filter((w) => qw.includes(w)).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, 5)
    .map((x) => x.i)
}

function pickItems(pool: ItemTag[], q: string): ItemTag[] {
  const qw = words(q).filter((w) => !STOP.has(w))
  if (!qw.length) return []
  return pool
    .map((i) => ({ i, n: words(i.title + ' ' + (i.brand ?? '')).filter((w) => qw.includes(w) || qw.includes(w.replace(/s$/, ''))).length }))
    .filter((x) => x.n > 0 && x.n / qw.length >= 0.5)
    .sort((a, b) => b.n - a.n || a.i.valueRef - b.i.valueRef)
    .map((x) => x.i)
}

const TRADE_RE = /\b(?:trade|trading|swap|swapping|offer|offering|give|giving)\s+(?:in\s+)?(?:my\s+|the\s+|a\s+|an\s+)?(.+?)\s+(?:for|to get|against)\s+(?:a\s+|an\s+|the\s+|some\s+)?(.+?)[?.!]*$/i

/** "Can I trade my lamp for a chair?" — Beck & Becka read the value match from the real floor. */
function tradeQuestion(floor: FloorPayload, q: string): { text: string; read: TradeRead | null } | null {
  const m = q.match(TRADE_RE)
  if (!m) return null
  const [, mineText, theirText] = m
  const myAvail = floor.myItems.filter((i) => i.status === 'available' && !i.inDrop)
  const mine = pickItems(myAvail, mineText)[0] ?? null
  let theirs: ItemTag | null = pickItems(floor.directory.filter((i) => i.status === 'available' && !i.inDrop), theirText)[0] ?? null
  if (!mine) {
    return { read: null, text: floor.me ? 'Beck: I could not match "' + mineText.trim() + '" to one of your items up for trade. Name one of yours (or put it up with the Plus) and I will read the value match.' : 'Beck: join the floor and put an item up, then I can read your value match against the item you want.' }
  }
  let get = theirs ? sideOf(theirs) : null
  if (!get) {
    const micro = findMicro(theirText)
    const cat = findCategory(theirText)
    const bl = micro ? floor.valueRead.baselines.micros[micro] : cat ? floor.valueRead.baselines.categories[cat] : undefined
    const category = micro ? getMicro(micro)!.category : cat
    if (!bl || bl.n < 2 || !category) {
      return { read: null, text: 'Becka: nothing on the floor matches "' + theirText.trim() + '" with enough real listings to set a value baseline yet, so there is no value read — honestly.' }
    }
    get = { id: null, title: (micro ? getMicro(micro)!.name : getCategory(cat!)!.name) + ' (floor average)', valueRef: bl.avg, category: category as CategoryId, micro: micro ?? null }
  }
  const read = tradeRead({
    give: sideOf(mine),
    get,
    bands: floor.valueRead.bands,
    baselines: floor.valueRead.baselines,
    mine: myAvail,
    floor: floor.directory,
    timing: floor.valueRead.timing,
    choices: floor.valueRead.choices,
    queue: floor.queue,
  })
  const lines = [
    'Beck: ' + read.alignment,
    'Becka: ' + (read.likelihood === null ? 'go-through likelihood — no percentage yet. ' : 'go-through likelihood ' + read.likelihood + '%. ') + read.likelihoodNote,
  ]
  lines.push('Becka on timing: ' + (read.time.estimatedMinutes === null ? read.time.note + '.' : 'estimated full trade ' + fmtMinutes(read.time.estimatedMinutes) + ' — ' + read.time.note))
  lines.push('Becka on choices: ' + (read.choices.acceptPct === null ? read.choices.note : 'accept ' + read.choices.acceptPct + '% · counter ' + read.choices.counterPct + '% · decline ' + read.choices.declinePct + '%' + (read.choices.completedSwapPct === null ? '' : ' · full swap ' + read.choices.completedSwapPct + '%') + '. ' + read.choices.note))
  if (read.baseline) lines.push('Floor baseline for ' + read.baseline.name + ': avg ref ' + read.baseline.avg + ' across ' + read.baseline.n + ' real pieces (' + read.baseline.min + '–' + read.baseline.max + ').')
  if (read.band === 'wide') {
    if (read.closerMine) lines.push('Closer pick from your floor list: "' + read.closerMine.title + '" (ref ' + read.closerMine.valueRef + ', ' + read.closerMine.gapPct + '% apart).')
    if (read.closerFloor.length) lines.push('Closer-value pieces up now: ' + read.closerFloor.map((c) => '"' + c.item.title + '" ref ' + c.item.valueRef + ' (' + c.item.owner.name + ')').join('; ') + '.')
    if (!read.closerMine && !read.closerFloor.length) lines.push('Nothing closer in value is up on the floor right now.')
  } else {
    lines.push('That is a ' + bandLabel(read.band) + ' — worth an offer.')
  }
  return { read, text: lines.join('\n') }
}

function findCategory(q: string): CategoryId | null {
  const lq = q.toLowerCase()
  const c = CATEGORIES.find((c) => lq.includes(c.name.toLowerCase()) || lq.includes(c.id))
  if (c) return c.id as CategoryId
  // Directory knowledge: a brand or product type named in the question points at its category.
  const k = knowledgeFor(q)
  return k.products[0]?.category ?? (k.brands[0]?.categories.length === 1 ? k.brands[0].categories[0] : null)
}

function findMicro(q: string): MicroId | null {
  const lq = q.toLowerCase()
  for (const c of CATEGORIES) for (const m of c.micros) if (lq.includes(m.name.toLowerCase())) return m.id as MicroId
  const placed = classifyItem(q.slice(0, 60))
  return placed.matched ? placed.micro : null
}

function microRead(floor: FloorPayload, micro: MicroId) {
  const m = getMicro(micro)!
  const cat = getCategory(m.category)!
  const ms = floor.stats.micros.find((s) => s.micro === micro)!
  const cs = floor.stats.categories.find((s) => s.category === m.category)!
  const holders = floor.directory.filter((i) => i.micro === micro)
  const online = [...new Map(holders.filter((i) => i.owner.online).map((i) => [i.owner.id, i.owner])).values()]
  const lines: string[] = []
  lines.push(`Where it fits: ${cat.name} › ${m.name}.`)
  if (ms.month === 0 && ms.listed === 0) {
    lines.push(`Beck: the floor has no read on ${m.name} yet — nothing listed and no completed swaps this month.`)
  } else {
    lines.push(
      `Beck: ${m.name} — ${ms.listed} up for trade now. Completed swaps today ${ms.day} (${pct(ms.dayShare)} of today's floor), this week ${ms.week} (${pct(ms.weekShare)} of the week)${ms.trend === null ? '' : `, trend ${ms.trend > 0 ? '+' : ''}${ms.trend} pts vs the month`}. ${cat.name} trade likelihood: ${cs.likelihood === null ? `no read yet (needs 3 answered offers, has ${cs.resolvedOffers})` : `${cs.likelihood}%`}.`,
    )
  }
  if (holders.length) {
    const names = [...new Set(holders.map((i) => i.owner.name))].slice(0, 6)
    lines.push(`Becka: trading it now — ${names.join(', ')}${online.length ? ` (${online.length} online right now)` : ' (none online this minute)'}. Closest pieces: ${holders.slice(0, 3).map((i) => `"${i.title}" from ${i.owner.name} in ${getNeighborhood(i.owner.neighborhood)?.name}`).join('; ')}.`)
  } else {
    lines.push(`Becka: nobody has ${m.name} up for trade right now.`)
  }
  const pairs = pairsFor(micro)
  lines.push(
    pairs.length
      ? `What pairs: on the floor, ${m.name} has swapped for ${pairs.slice(0, 3).map(([id, n]) => `${getMicro(id)?.name} (${n})`).join(', ')}.`
      : `What pairs: no completed swaps with ${m.name} yet, so the floor has no pairing read.`,
  )
  return lines.join('\n')
}

function answer(floor: FloorPayload, q: string) {
  const lq = q.toLowerCase()
  const items = findItems(floor, q)
  const micro = items[0]?.micro ?? findMicro(q)
  const cat = findCategory(q)
  if (/\b(most|top|hottest|trending|moving)\b/.test(lq) && !micro && !cat) {
    const moving = floor.stats.categories.filter((c) => c.week > 0).sort((a, b) => b.week - a.week)
    if (!moving.length) return `Beck: no swaps have completed on the floor this week yet, so there is no top read. ${floor.counts.itemsListed} items are up right now across ${floor.stats.categories.filter((c) => c.listed).length} categories.`
    return `Beck: completed swaps this week — ${moving.slice(0, 5).map((c) => `${getCategory(c.category)?.name} ${c.week} (${pct(c.weekShare)})`).join(', ')}.`
  }
  const out: string[] = []
  if (items.length) {
    const i = items[0]
    out.push(`"${i.title}" — ${i.condition}, value ref ${i.valueRef} (for tallying only), held by ${i.owner.name} in ${getNeighborhood(i.owner.neighborhood)?.name}${i.owner.online ? ', online now' : ''}. Offers so far: ${i.offersReceived}.`)
  }
  if (micro) out.push(microRead(floor, micro))
  else if (cat) {
    const c = getCategory(cat)!
    const cs = floor.stats.categories.find((s) => s.category === cat)!
    out.push(cs.listed === 0 && cs.month === 0
      ? `Beck: the floor has no read on ${c.name} yet — nothing listed and no completed swaps this month.`
      : `Beck: ${c.name} — ${cs.listed} up now; completed swaps today ${cs.day} (${pct(cs.dayShare)}), this week ${cs.week} (${pct(cs.weekShare)}), this month ${cs.month} (${pct(cs.monthShare)}). Trade likelihood ${pct(cs.likelihood)}.`)
    out.push(`Micro categories: ${c.micros.map((m) => m.name).join(', ')}.`)
  }
  const known = knowledgeLine(q)
  if (known) out.push(known)
  if (!out.length) {
    const ks = knowledgeStats()
    return `Beck & Becka know all ${ks.categories} categories, ${ks.micros} micro-categories, ${ks.brands.toLocaleString('en-US')} brands and ${ks.products.toLocaleString('en-US')} product types, but couldn't place that one. Name an item, brand or category — ${CATEGORIES.slice(0, 6).map((c) => c.name).join(', ')}… — and I'll read it from the live floor. Right now: ${floor.counts.itemsListed} items up, ${floor.counts.tradersOnline} traders online, ${floor.counts.tradesThisWeek} completed swaps this week.`
  }
  return out.join('\n')
}

export async function POST(req: Request) {
  try {
    await ready()
    const viewerId = await currentTraderId()
    const body = await readJson(req)
    // Trade Experts: structured search (item, category, micro, brand, size, weight, description, area).
    if (body.search && typeof body.search === 'object') {
      const expert = body.expert === 'beck' || body.expert === 'becka' ? body.expert : 'both'
      return NextResponse.json({ result: tradeExperts(viewerId, body.search, expert) })
    }
    const question = typeof body.question === 'string' ? body.question.trim() : ''
    if (!question) return NextResponse.json({ error: 'Ask a question' }, { status: 400 })
    if (question.length > 500) return NextResponse.json({ error: 'Keep it under 500 characters' }, { status: 400 })
    const floorNow = getFloor(viewerId)
    const tq = tradeQuestion(floorNow, question)
    const text = tq ? tq.text : answer(floorNow, question)
    let result = null
    try {
      const r = tradeExperts(viewerId, { text: question })
      if (r.fit || r.beck.totalMatches) result = r
    } catch {
      result = null
    }
    const gBase = tq ? null : guideSummary({ title: question.replace(/[?!.]+/g, ' ').slice(0, 80) })
    const gBl = gBase ? floorNow.valueRead.baselines.categories[gBase.categoryId] : undefined
    const valueGuide = gBase ? { ...gBase, floor: gBl && gBl.n > 0 ? { avg: gBl.avg, n: gBl.n } : null } : null
    return NextResponse.json({ answer: text, result: tq ? null : result, tradeRead: tq?.read ?? null, knowledge: knowledgeLine(question), valueGuide })
  } catch (error) {
    return errorResponse(error)
  }
}
