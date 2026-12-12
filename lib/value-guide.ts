// Auto Trade-Value Guide for Evenzo: an instant ESTIMATE of a trade-value band and a suggested reference
// from Brand Tier + Category + Condition. It is computed from fixed relative "trade-value points" tables, not from
// community trade history, and it is always labelled that way. Real Evenzo floor averages are shown beside it
// when real items exist in the category. Points are for tallying trades only.
import { CATEGORIES, classifyItem, getCategory, getMicro, isCategoryId, normalizeCondition, type CategoryId } from './catalog'
import { canonicalBrand, findBrands, isKnownBrand } from './brand-directory'

export const AUTO_GUIDE_LABEL = 'Auto Trade-Value Guide'
export const AUTO_GUIDE_SOURCE = 'Auto Trade-Value Guide · Estimated from Brand, Category & Condition'
export const AUTO_GUIDE_NOTE = 'Estimated from brand, category & condition — live floor comps blend in as real trades close.'

export type TierId = 'ultra' | 'major' | 'accessible' | 'mainstream' | 'unbranded'
export const TIERS: Record<TierId, { label: string; mult: number }> = {
  ultra: { label: 'Haute Horlogerie / Ultra-Luxury', mult: 14 },
  major: { label: 'Major Luxury Designer', mult: 6 },
  accessible: { label: 'Accessible Luxury / Contemporary', mult: 2 },
  mainstream: { label: 'Mainstream / Everyday', mult: 1 },
  unbranded: { label: 'Unbranded / Custom / Local Maker', mult: 0.6 },
}

export const CONDITION_MULT = { New: 1, 'Like New': 0.85, 'Lightly Used': 0.68, Used: 0.5 } as const
export type GuideCondition = keyof typeof CONDITION_MULT

const norm = (s: string) =>
  ' ' + s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim() + ' '

// brand → extra factor inside its tier (e.g. a Patek is worth far more than another ultra-luxury house's piece).
const ULTRA: Record<string, number> = {
  'Patek Philippe': 3, 'Audemars Piguet': 2.5, 'Richard Mille': 3, 'Vacheron Constantin': 2, 'Hermès': 1, 'Graff': 2, 'Harry Winston': 2, 'Chanel': 1,
  'A. Lange & Söhne': 2, 'Jaeger-LeCoultre': 0.8, 'Breguet': 1.2, 'Blancpain': 1, 'Piaget': 1, 'Chopard': 0.8, 'Roger Dubuis': 1, 'Franck Muller': 0.8, 'Bugatti': 1,
}
const MAJOR: Record<string, number> = {
  Rolex: 2, Cartier: 1.5, 'Tiffany & Co.': 1.3, 'Louis Vuitton': 1, Gucci: 1, Prada: 1, Dior: 1, Versace: 0.9, Fendi: 1, 'Saint Laurent': 1, Balenciaga: 1, Goyard: 1.1,
  'Bottega Veneta': 1, 'Van Cleef & Arpels': 2, Bulgari: 1.3, 'TAG Heuer': 0.8, Omega: 1, Moncler: 0.9, Leica: 1, Burberry: 0.8, Celine: 1, Givenchy: 0.9, Valentino: 0.9,
  Loewe: 0.9, Jacquemus: 0.7, 'Miu Miu': 0.9, 'Alexander McQueen': 0.9, 'Off-White': 0.7, 'Fear of God': 0.7, 'Chrome Hearts': 1.2, 'Dolce & Gabbana': 0.9, 'Tom Ford': 0.9,
  'Salvatore Ferragamo': 0.7, 'Christian Louboutin': 0.9, 'Jimmy Choo': 0.7, 'Manolo Blahnik': 0.8, 'Maison Margiela': 0.8, 'Rick Owens': 0.8, 'Loro Piana': 1, 'Brunello Cucinelli': 1,
  'Ermenegildo Zegna': 0.8, 'Max Mara': 0.8, 'Giorgio Armani': 0.8, 'Balmain': 0.8, 'Lanvin': 0.7, 'The Row': 1, 'Thom Browne': 0.8, 'Amiri': 0.7, 'Palm Angels': 0.6, 'Stella McCartney': 0.7,
  Bally: 0.6, Berluti: 0.9, 'Roger Vivier': 0.8, 'Mikimoto': 1, Breitling: 0.8, 'IWC': 0.9, Panerai: 0.9, Hublot: 0.9, Tudor: 0.6, 'Zenith': 0.7, 'Grand Seiko': 0.7,
}
const ACCESSIBLE: Record<string, number> = {
  Coach: 1, 'Kate Spade': 0.9, 'Michael Kors': 0.9, 'Tory Burch': 1, 'Marc Jacobs': 1, 'Polène': 1.1, Longchamp: 0.9, 'David Yurman': 1.2, 'Canada Goose': 1.1, "Arc'teryx": 1,
  'Stone Island': 1.1, 'Ralph Lauren': 0.8, 'Polo Ralph Lauren': 0.7, Rimowa: 1.2, Tumi: 1, Apple: 1, Dyson: 1, KitchenAid: 0.9, Fender: 1, Gibson: 1, 'Dooney & Bourke': 0.8,
  'Furla': 0.8, MCM: 1, Mulberry: 1, 'Chloé': 1.1, Fossil: 0.5, 'Vera Bradley': 0.5, 'Rebecca Minkoff': 0.7, 'Mansur Gavriel': 0.9, Strathberry: 0.9, 'Cult Gaia': 0.9, Staud: 0.8, 'By Far': 0.9,
  Ganni: 0.8, Theory: 0.7, Vince: 0.7, Reformation: 0.7, Zimmermann: 0.9, 'Isabel Marant': 1, 'Hugo Boss': 0.7, 'Brooks Brothers': 0.6, 'Acne Studios': 0.9, 'Comme des Garçons': 1, 'Kenzo': 0.8,
  'Paco Rabanne': 0.8, 'Etro': 0.8, Missoni: 0.8, 'Emilio Pucci': 0.8, 'Emporio Armani': 0.6, 'Armani Exchange': 0.4, 'Versace Jeans Couture': 0.6, 'Alexander Wang': 0.9, 'Stüssy': 0.8, Supreme: 1.2, BAPE: 1, Kith: 0.8,
  'Patagonia': 0.7, 'The North Face': 0.6, Lululemon: 0.6, Pandora: 0.6, Swarovski: 0.7, 'Ray-Ban': 0.5, Oakley: 0.5, 'Tom Dixon': 1, 'Herman Miller': 1.3, Vitra: 1.2, Knoll: 1.2, 'Le Creuset': 0.8, Vitamix: 0.8,
  Bose: 0.8, Sonos: 0.9, Samsung: 0.9, Sony: 0.9, Nikon: 0.8, Canon: 0.8, Fujifilm: 0.9, Garmin: 0.7, Shinola: 1, Movado: 0.5, Seiko: 0.5, Tissot: 0.5, Hamilton: 0.6, 'Michele': 0.4, Brompton: 0.8, Trek: 0.8, Specialized: 0.8,
}
const MAINSTREAM_HYPE: Record<string, number> = { Jordan: 1.8, Yeezy: 1.6, 'Nike SB': 1.1 }
const MAINSTREAM = ['Nike', 'Adidas', 'UGG', 'Timberland', 'Zara', 'Uniqlo', 'Funko', 'LEGO', 'DeWalt', 'H&M', 'Gap', 'Old Navy', 'Levi\'s', 'Vans', 'Converse', 'Puma', 'Reebok', 'New Balance', 'Crocs', 'Skechers', 'Dr. Martens', 'Carhartt', 'Hasbro', 'Mattel', 'IKEA', 'Target', 'Walmart', 'Amazon', 'Hot Wheels', 'Pokémon', 'Marvel', 'DC Comics', 'Milwaukee', 'Ryobi', 'Black+Decker', 'Instant Pot', 'Ninja', 'Cuisinart', 'Hamilton Beach', 'Lodge', 'Hallmark', 'Birkenstock', 'Champion', 'Under Armour', 'Fila', 'Columbia', 'Hanes', 'Wrangler', 'Lee', 'Old Navy', 'Banana Republic', 'J.Crew', 'Madewell', 'Express', 'Forever 21', 'Shein', 'Fanatics', 'Mitchell & Ness', 'Topps', 'Panini']

type TierEntry = { name: string; key: string; tier: TierId; boost: number }
const TIER_ENTRIES: TierEntry[] = (() => {
  const out: TierEntry[] = []
  const add = (tier: TierId, m: Record<string, number>) => { for (const [name, boost] of Object.entries(m)) out.push({ name, key: norm(name), tier, boost }) }
  add('ultra', ULTRA); add('major', MAJOR); add('accessible', ACCESSIBLE); add('mainstream', MAINSTREAM_HYPE)
  for (const n of MAINSTREAM) out.push({ name: n, key: norm(n), tier: 'mainstream', boost: 1 })
  // Hermès-style spelling aliases and short names people actually type.
  const alias: [string, string][] = [['hermes', 'Hermès'], ['ysl', 'Saint Laurent'], ['yves saint laurent', 'Saint Laurent'], ['lv', 'Louis Vuitton'], ['patek', 'Patek Philippe'], ['ap', 'Audemars Piguet'], ['vca', 'Van Cleef & Arpels'], ['tiffany', 'Tiffany & Co.'], ['mcqueen', 'Alexander McQueen'], ['d and g', 'Dolce & Gabbana'], ['dolce gabbana', 'Dolce & Gabbana'], ['vuitton', 'Louis Vuitton'], ['north face', 'The North Face'], ['arcteryx', "Arc'teryx"]]
  for (const [a, canon] of alias) { const e = out.find((x) => x.name === canon); if (e) out.push({ ...e, key: norm(a) }) }
  const seen = new Set<string>()
  return out.filter((e) => (seen.has(e.key) ? false : (seen.add(e.key), true))).sort((a, b) => b.key.length - a.key.length)
})()
const TIER_BY_KEY = new Map(TIER_ENTRIES.map((e) => [e.key, e]))

/** Baseline = relative trade-value points for a mainstream-brand, New piece in each category. */
export const CATEGORY_BASELINE: Record<string, number> = {
  cards: 60, 'sports-memorabilia': 250, furniture: 300, lighting: 90, art: 400, 'bags-luggage': 300, footwear: 150, holiday: 40, clothing: 120, 'gloves-winter': 60,
  electronics: 400, kitchen: 120, office: 120, 'restaurant-bar': 300, hotel: 250, movies: 25, media: 25, 'video-games': 50, 'hair-beauty': 40, 'dog-supplies': 40,
  'cat-supplies': 35, 'food-snacks': 20, 'baby-kids': 60, 'car-auto': 150, bedding: 90, jewelry: 300, eyewear: 160, medical: 80, sports: 120, music: 350,
  'home-improvement': 150, marine: 600, vehicles: 4000, coins: 150, printing: 100, digital: 80, garden: 90, crafts: 50, 'games-puzzles': 35, photography: 450,
  antiques: 300, 'trading-places': 1500, other: 50,
}
/** How strongly a brand tier moves value in each category (1 = full effect). Everything else uses 0.6. */
const SENSITIVITY: Record<string, number> = {
  'bags-luggage': 1, clothing: 1, jewelry: 1, eyewear: 1, footwear: 1, 'gloves-winter': 1, 'sports-memorabilia': 0.6, electronics: 0.5, photography: 0.7, furniture: 0.7, vehicles: 0.4,
  music: 0.6, 'video-games': 0.25, art: 0.5, antiques: 0.3, coins: 0.2, 'trading-places': 0.2, digital: 0.3, 'food-snacks': 0.2, medical: 0.2, 'car-auto': 0.4, marine: 0.4,
}

/** Micro-category adjustments inside a category (a belt is not a coat). Matched on the micro id / name. */
const MICRO_ADJ: { re: RegExp; f: number }[] = [
  { re: /belt/i, f: 0.35 }, { re: /wallet|cardholder|card holder/i, f: 0.35 }, { re: /cl-accessories|scarves, ties/i, f: 0.3 },
  { re: /fur coat|fur \/ faux/i, f: 2 }, { re: /leather|shearling/i, f: 1.7 }, { re: /pea coat|overcoat|trench/i, f: 1.5 }, { re: /jeans|denim/i, f: 0.6 },
  { re: /shirts & tops|\btops\b/i, f: 0.5 }, { re: /shorts|bottoms|dress pants/i, f: 0.55 }, { re: /blazers|suits/i, f: 1.3 }, { re: /backpack/i, f: 0.7 }, { re: /crossbody|clutch/i, f: 0.7 },
  { re: /tote/i, f: 0.8 }, { re: /travel gear|packing/i, f: 0.4 }, { re: /sweaters|activewear/i, f: 0.55 },
]

const stepFor = (n: number) => (n < 100 ? 5 : n < 1000 ? 10 : n < 10000 ? 50 : 100)
const roundTo = (n: number, step = stepFor(n)) => Math.max(step, Math.round(n / step) * step)

export interface TradeValueInput { title?: string; brand?: string; category?: string; micro?: string; condition?: string }
export interface TradeValueEstimate {
  low: number
  mid: number
  high: number
  tierLabel: string
  tier: TierId
  basis: string
  categoryName: string
  categoryId: string
  micro: string | null
  brand: string | null
  condition: GuideCondition
  /** The exact steps: category base × brand tier × item type × condition. */
  steps: { baseNote: string | null; base: number; tier: number; item: number; item_name: string | null; condition: number; raw: number }
}

/** Brand tier from the explicit brand field first, then from the title text (directory-aware spelling). */
export function detectBrand(title: string, brand?: string): { name: string | null; tier: TierId; boost: number; known: boolean } {
  const b = (brand ?? '').trim()
  if (b) {
    const canon = canonicalBrand(b)
    const hit = TIER_BY_KEY.get(norm(canon)) ?? TIER_BY_KEY.get(norm(b))
    if (hit) return { name: hit.name, tier: hit.tier, boost: hit.boost, known: true }
    if (/^(unbranded|independent|handmade|custom|local maker|no brand|none|n\/a)/i.test(b)) return { name: null, tier: 'unbranded', boost: 1, known: false }
    return { name: canon, tier: isKnownBrand(b) ? 'mainstream' : 'unbranded', boost: 1, known: isKnownBrand(b) }
  }
  const hay = norm(title)
  for (const e of TIER_ENTRIES) if (hay.includes(e.key)) return { name: e.name, tier: e.tier, boost: e.boost, known: true }
  const dir = findBrands(title).find((m) => !m.weak)
  if (dir) return { name: dir.brand, tier: 'mainstream', boost: 1, known: true }
  return { name: null, tier: 'unbranded', boost: 1, known: false }
}

function resolveCategory(input: TradeValueInput): { id: string; micro: string | null } {
  const catHint = input.category && isCategoryId(input.category) ? input.category : ''
  const title = (input.title ?? '').slice(0, 80)
  if (catHint && input.micro && getMicro(input.micro)?.category === catHint) return { id: catHint, micro: input.micro }
  if (title.trim().length > 1 || input.micro) {
    const p = classifyItem(title, undefined, catHint || undefined, input.micro || undefined)
    if (catHint) return { id: catHint, micro: p.category === catHint ? p.micro : null }
    if (p.matched) return { id: p.category, micro: p.micro }
  }
  return { id: catHint || 'other', micro: null }
}

export function estimateTradeValue(input: TradeValueInput): TradeValueEstimate {
  const title = input.title ?? ''
  const cat = resolveCategory({ ...input, title: title + ' ' + (input.brand ?? '') })
  const det = detectBrand(title, input.brand)
  const condition = (normalizeCondition(input.condition) ?? 'Lightly Used') as GuideCondition
  const gaming = cat.id === 'video-games' ? gamingProfile(title + ' ' + (input.brand ?? ''), cat.micro) : null
  const base = gaming?.base ?? CATEGORY_BASELINE[cat.id] ?? 50
  const sens = SENSITIVITY[cat.id] ?? 0.6
  const tierMult = TIERS[det.tier].mult
  const eff = 1 + (tierMult * det.boost - 1) * sens
  const microName = cat.micro ? getMicro(cat.micro)?.name ?? '' : ''
  const microF = (cat.id === 'clothing' || cat.id === 'bags-luggage') && MICRO_ADJ.find((m) => m.re.test((cat.micro ?? '') + ' ' + microName))?.f || 1
  const raw = base * Math.max(0.2, eff) * microF * CONDITION_MULT[condition]
  const capped = Math.min(100000, Math.max(5, raw))
  const mid = roundTo(capped)
  const step = stepFor(mid)
  const low = Math.min(mid - step, roundTo(capped * 0.75, step))
  const high = Math.min(100000, Math.max(mid + step, roundTo(capped * 1.25, step)))
  const categoryName = getCategory(cat.id)?.name ?? 'Everything Else'
  const basis =
    AUTO_GUIDE_SOURCE + ' — ' + (det.name ? det.name + ' · ' : '') + TIERS[det.tier].label + ' × ' + categoryName + ' × ' + condition + ' (' + CONDITION_MULT[condition] + 'x). Trade-value points are for tallying only.'
  return { low: Math.max(5, low), mid, high, tierLabel: TIERS[det.tier].label, tier: det.tier, basis, categoryName, categoryId: cat.id, micro: cat.micro, brand: det.name, condition, steps: { baseNote: gaming?.label ?? null, base, tier: Math.round(Math.max(0.2, eff) * 100) / 100, item: microF, item_name: microF === 1 ? null : microName, condition: CONDITION_MULT[condition], raw: Math.round(capped) } }
}

export const GUIDE_CONDITIONS = Object.keys(CONDITION_MULT) as GuideCondition[]

/** Same item across all four conditions (used by Beck & Becka answers). */
export function estimateAllConditions(input: Omit<TradeValueInput, 'condition'>) {
  return GUIDE_CONDITIONS.map((c) => estimateTradeValue({ ...input, condition: c }))
}

/** Is there enough in the text to say something honest? (a brand, or a recognised category). */
export function hasGuideSignal(input: TradeValueInput): boolean {
  const det = detectBrand(input.title ?? '', input.brand)
  if (det.known && det.name) return true
  const cat = resolveCategory(input)
  return cat.id !== 'other'
}

export const fmtPts = (n: number) => n.toLocaleString('en-US')
export const fmtRange = (e: { low: number; high: number }) => '~' + fmtPts(e.low) + ' – ' + fmtPts(e.high) + ' pts'

export const ALL_CATEGORY_IDS = CATEGORIES.map((c) => c.id as CategoryId)

export const TIER_NOTE: Record<TierId, string> = {
  ultra: 'Highest-demand houses — the brand lifts the band the most.',
  major: 'Major luxury name — strong, steady demand lifts the band well above everyday brands.',
  accessible: 'Accessible luxury / contemporary — a clear step up from everyday brands.',
  mainstream: 'Well-known everyday brand — the category baseline applies.',
  unbranded: 'Unbranded, custom or local maker — the band sits just under the category baseline. A named brand would raise it.',
}

/** Category-specific wear & authenticity spots traders often overlook. */
export function wearCheckpoints(categoryId: string, micro?: string | null, title = ''): { heading: string; spots: string[] } {
  const microName = micro ? getMicro(micro)?.name ?? '' : ''
  const txt = (title + ' ' + microName + ' ' + (micro ?? '')).toLowerCase()
  switch (categoryId) {
    case 'bags-luggage':
      return { heading: 'Handbag & bag spots to inspect', spots: ['Corner piping & edges (rubbing, color transfer)', 'Interior lining & pockets (stains, ink, peeling)', 'Strap & handle glaze, stitching (cracking, darkening)', 'Hardware: zippers, clasps, plating wear', 'Date code / serial & authenticity card', 'Dust bag, box & receipt'] }
    case 'jewelry':
      return /watch|timepiece|chrono|rolex|patek|omega|cartier tank|tag heuer|audemars|seiko/.test(txt)
        ? { heading: 'Watch spots to inspect', spots: ['Crystal scratches or chips', 'Bezel & case dings, any polish history', 'Bracelet stretch & clasp fit', 'Serial / reference number, box & papers', 'Crown, pushers & timekeeping'] }
        : { heading: 'Jewelry spots to inspect', spots: ['Hallmarks & metal stamps', 'Clasp, prongs & stone settings', 'Chain stretch & link wear', 'Certificate, appraisal & box'] }
    case 'footwear':
      return { heading: 'Shoe & sneaker spots to inspect', spots: ['Heel drag & sole wear', 'Toe-box crease', 'Outsole yellowing & midsole crumble', 'Insole & lining wear', 'Original box, laces & tags'] }
    case 'electronics':
    case 'photography':
      return { heading: 'Electronics spots to inspect', spots: ['Battery health / cycle count', 'Screen burn-in, dead pixels & scratches', 'Ports, buttons & charging', 'Cables & accessories included', 'Accounts signed out / factory reset'] }
    case 'clothing':
    case 'gloves-winter':
      return { heading: 'Apparel spots to inspect', spots: ['Collar, cuffs & underarms', 'Seams, zippers & buttons', 'Pilling, fading & stains', 'Brand label, size tag & care tag', 'Original tags or garment bag'] }
    case 'eyewear':
      return { heading: 'Eyewear spots to inspect', spots: ['Lens scratches & coating wear', 'Hinges, nose pads & temple tips', 'Model & serial printed inside the arm', 'Case, cloth & authenticity card'] }
    case 'cards':
    case 'games-puzzles':
      return { heading: 'Collectible spots to inspect', spots: ['Corners, edges & surface', 'Box condition & window', 'Sealed vs. opened, original packaging', 'Grade, COA or edition number'] }
    case 'sports-memorabilia':
      return { heading: 'Memorabilia spots to inspect', spots: ['COA / authentication hologram', 'Signature fade, stitching & patches', 'Team tags, era & player', 'UV or display-case damage'] }
    case 'furniture':
    case 'antiques':
      return { heading: 'Furniture & antique spots to inspect', spots: ['Scratches, dents & water rings', 'Joints, legs & wobble', 'Upholstery stains & sun fade', 'Maker mark, repairs & missing parts'] }
    case 'art':
      return { heading: 'Artwork spots to inspect', spots: ['Signature, edition number & COA', 'Frame, glass & mat condition', 'Fading, foxing or creases', 'Provenance or artist info'] }
    case 'video-games': {
      const gp = gamingProfile(title, micro)
      if (gp) return gamingWear(gp.kind, !!gp.plat.handheld)
      return { heading: 'Media & gear spots to inspect', spots: ['Disc / cartridge wear and scratches', 'Case, manual & inserts', 'Working order tested', 'Serial / model & included cables'] }
    }
    case 'music':
    case 'media':
    case 'movies':
      return { heading: 'Media & gear spots to inspect', spots: ['Disc / cartridge / string wear and scratches', 'Case, manual & inserts', 'Working order tested', 'Serial / model & included cables'] }
    case 'vehicles':
    case 'car-auto':
    case 'marine':
      return { heading: 'Vehicle & parts spots to inspect', spots: ['Mileage / hours, VIN & title ready', 'Rust, dents & paint', 'Tires, brakes & battery', 'Service records & keys'] }
    default:
      return { heading: 'Spots to inspect', spots: ['Scratches, dents & stains', 'Missing parts or accessories', 'Works as it should', 'Original box, manual or receipt'] }
  }
}

export interface StoryCheck { id: 'details' | 'wear' | 'proof'; label: string; found: boolean; tip: string }
/** Does the Item Story carry the high-trust specifics that help swaps close faster? */
export function storySignals(story: string): { checks: StoryCheck[]; found: number } {
  const s = story ?? ''
  const checks: StoryCheck[] = [
    { id: 'details', label: 'Size / model details', found: /\b(size|sz|model|serial|reference|gen|generation|xs|xl|xxl|small|medium|large|colou?r|\d+\s?(in|inch|inches|cm|mm|gb|tb|oz|lb|lbs|ft))\b/i.test(s), tip: 'Add the size, model or measurements.' },
    { id: 'wear', label: 'Wear notes', found: /\b(scratch|scuff|dent|chip|crack|stain|fade|faded|worn|wear|pilling|tear|flaw|marks?|minor|no (damage|flaws|stains|wear)|pristine|never worn|unworn|like new)\b/i.test(s), tip: 'Name any wear, even small — honest notes earn trust.' },
    { id: 'proof', label: 'Box / receipt / COA / papers', found: /\b(box|receipt|coa|certificate|papers|authenticity|dust ?bag|tags?|warranty|packaging|manual|invoice|appraisal|serial|date code)\b/i.test(s), tip: 'Mention the box, receipt, COA or papers if you have them.' },
  ]
  return { checks, found: checks.filter((c) => c.found).length }
}

export interface GuideSummary {
  brand: string | null
  tierLabel: string
  categoryId: string
  categoryName: string
  source: string
  note: string
  bands: { condition: GuideCondition; low: number; mid: number; high: number }[]
  /** Real Evenzo floor average for the category, only when real floor items exist. */
  floor: { avg: number; n: number } | null
}

/** What Beck & Becka say about an item: the estimate across all four conditions, plus the real floor average when there is one. */
export function guideSummary(input: Omit<TradeValueInput, 'condition'>, floor?: { avg: number; n: number } | null): GuideSummary | null {
  if (!hasGuideSignal(input)) return null
  const all = estimateAllConditions(input)
  const f = all[0]
  return {
    brand: f.brand,
    tierLabel: f.tierLabel,
    categoryId: f.categoryId,
    categoryName: f.categoryName,
    source: AUTO_GUIDE_SOURCE,
    note: AUTO_GUIDE_NOTE,
    bands: all.map((e) => ({ condition: e.condition, low: e.low, mid: e.mid, high: e.high })),
    floor: floor && floor.n > 0 ? { avg: floor.avg, n: floor.n } : null,
  }
}

// ---- Video games: consoles, controllers and physical games are priced separately (a game is not a console).
export type GamingKind = 'game' | 'console' | 'controller'
interface Plat { id: string; re: RegExp; label: string; console: number; game: number; controller: number; handheld?: boolean }
const PLATS: Plat[] = [
  { id: 'ps5', re: /\bps ?5\b|playstation ?5|dualsense|portal/, label: 'PS5', console: 450, game: 50, controller: 70 },
  { id: 'ps4', re: /\bps ?4\b|playstation ?4|dualshock ?4|\bds4\b|psvr/, label: 'PS4', console: 150, game: 30, controller: 45 },
  { id: 'vita', re: /\bvita\b|psvita|ps tv/, label: 'PS Vita', console: 150, game: 30, controller: 30, handheld: true },
  { id: 'psp', re: /\bpsp\b|playstation portable|\bumd\b/, label: 'PSP', console: 90, game: 20, controller: 20, handheld: true },
  { id: 'ps3', re: /\bps ?3\b|playstation ?3|dualshock ?3|sixaxis/, label: 'PS3', console: 100, game: 20, controller: 25 },
  { id: 'ps2', re: /\bps ?2\b|playstation ?2|dualshock ?2/, label: 'PS2', console: 90, game: 20, controller: 25 },
  { id: 'ps1', re: /\bps ?1\b|\bpsx\b|psone|playstation ?1|playstation game|playstation console/, label: 'PS1', console: 80, game: 25, controller: 25 },
  { id: 'xss', re: /series s\b/, label: 'Xbox Series S', console: 250, game: 50, controller: 60 },
  { id: 'xsx', re: /series x\b|xbox series|series x s/, label: 'Xbox Series X', console: 450, game: 50, controller: 60 },
  { id: 'xone', re: /xbox one|\bone x\b|\bone s\b/, label: 'Xbox One', console: 140, game: 30, controller: 50 },
  { id: 'x360', re: /xbox ?360|\bx360\b|kinect/, label: 'Xbox 360', console: 90, game: 20, controller: 30 },
  { id: 'xog', re: /original xbox|xbox classic|\bog xbox\b|xbox og|xbox 1st gen|xbox first gen|duke/, label: 'Original Xbox', console: 100, game: 25, controller: 25 },
  { id: 'xbox', re: /\bxbox\b/, label: 'Xbox', console: 200, game: 30, controller: 50 },
]
const gnorm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

/** Console / handheld vs controller vs physical game, from the words used (then the micro-category). Null when it is not a recognised platform. */
export function gamingProfile(title: string, micro?: string | null): { kind: GamingKind; plat: Plat; base: number; label: string } | null {
  const t = gnorm(title + ' ' + (micro ?? '').replace(/-/g, ' '))
  const plat = (/original xbox|xbox classic|\bog xbox\b|xbox og|xbox 1st gen/.test(t) ? PLATS.find((p) => p.id === 'xog') : undefined) ?? PLATS.find((p) => p.re.test(t))
  if (!plat) return null
  let kind: GamingKind | null = null
  if (/\bgames?\b|\bumd\b|\bdisc\b|\bcib\b|\bsealed\b/.test(t) && !/controller|console/.test(t)) kind = 'game'
  else if (/controller|dualsense|dualshock|sixaxis|gamepad|elite|headset|expansion card|charging|dock\b|pulse 3d|adaptive/.test(t)) kind = 'controller'
  else if (/console|system|slim|\bpro\b|digital edition|bundle|portal|handheld|series [xs]\b|xbox one [xs]\b|one x\b|xbox 360 [se]\b|\b(psp|vita) ?(1000|2000|3000|go|street)\b/.test(t)) kind = 'console'
  if (!kind && micro) kind = /-consoles?$/.test(micro) ? 'console' : /-controllers?$/.test(micro) ? 'controller' : /-games?$/.test(micro) ? 'game' : null
  if (!kind) kind = /\bgames?\b/.test(t) ? 'game' : 'game'
  let base = kind === 'console' ? plat.console : kind === 'controller' ? plat.controller : plat.game
  let label = plat.label + (kind === 'console' ? (plat.handheld ? ' handheld console' : ' console') : kind === 'controller' ? ' controller / accessory' : ' game')
  if (kind === 'console') {
    if (plat.id === 'ps5' && /\bpro\b/.test(t)) { base = 700; label = 'PS5 Pro console' }
    else if (plat.id === 'ps5' && /portal/.test(t)) { base = 200; label = 'PlayStation Portal' }
    else if (plat.id === 'ps5' && /digital/.test(t)) { base = 400; label = 'PS5 Digital Edition console' }
    else if (plat.id === 'ps4' && /\bpro\b/.test(t)) { base = 180; label = 'PS4 Pro console' }
    else if (plat.id === 'xone' && /\bone x\b/.test(t)) { base = 200; label = 'Xbox One X console' }
  }
  if (kind === 'controller') {
    if (plat.id === 'ps5' && /edge/.test(t)) { base = 200; label = 'DualSense Edge controller' }
    else if (/elite/.test(t)) { base = 150; label = 'Xbox Elite controller' }
  }
  return { kind, plat, base, label }
}

export function gamingWear(kind: GamingKind, handheld: boolean): { heading: string; spots: string[] } {
  if (kind === 'game') return { heading: 'Game spots to inspect', spots: ['Disc surface scratches (tilt to the light)', 'Original case & cover art (cracks, sun fade, missing slipcover)', 'Manual & inserts — Complete-in-Box (CIB)', 'Platform & region label matches your console', 'Unused download codes or online-pass notes'] }
  if (kind === 'controller') return { heading: 'Controller & accessory spots to inspect', spots: ['Stick drift (test both thumbsticks)', 'Button, bumper & trigger response', 'Charging / USB port & battery life', 'Shell wear, grip peeling & cracks', 'Original box, cable & wireless dongle'] }
  return handheld
    ? { heading: 'Handheld console spots to inspect', spots: ['Screen scratches & dead pixels', 'Analog stick / nub drift and button wear', 'Battery swelling or short life', 'Charger, memory card & original box', 'Disc / card slot reads'] }
    : { heading: 'Console spots to inspect', spots: ['Disc drive reads & ejects', 'HDMI, USB & power ports', 'Fan noise & overheating', 'Cables, power cord & original box', 'Stick drift on the controller that comes with it', 'Account signed out & factory reset'] }
}
