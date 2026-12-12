export const NEIGHBORHOODS = [
  { id: 'kips-bay', name: 'Kips Bay', lat: 40.742, lng: -73.9786, status: 'live' },
  { id: 'murray-hill', name: 'Murray Hill', lat: 40.7479, lng: -73.9757, status: 'opening' },
  { id: 'gramercy', name: 'Gramercy', lat: 40.7368, lng: -73.9845, status: 'opening' },
  { id: 'nomad', name: 'NoMad', lat: 40.744, lng: -73.988, status: 'opening' },
  { id: 'flatiron', name: 'Flatiron', lat: 40.741, lng: -73.9897, status: 'opening' },
  { id: 'stuy-town', name: 'Stuyvesant Town', lat: 40.7316, lng: -73.9781, status: 'opening' },
  { id: 'turtle-bay', name: 'Turtle Bay', lat: 40.7527, lng: -73.968, status: 'opening' },
  { id: 'east-village', name: 'East Village', lat: 40.7265, lng: -73.9815, status: 'opening' },
] as const

export type NeighborhoodId = (typeof NEIGHBORHOODS)[number]['id']

interface MicroDef {
  id: string
  name: string
  words: readonly string[]
}

function micro(id: string, name: string, words: string) {
  return { id, name, words: words.split(' ') } satisfies MicroDef
}

export const CATEGORIES = [
  {
    id: 'cards',
    name: 'Cards',
    search: 'trading card shop',
    micros: [
      micro('sports-cards', 'Sports cards', 'baseball basketball football hockey soccer topps panini rookie'),
      micro('tcg', 'Trading card games', 'pokemon magic mtg yugioh yu-gi-oh lorcana tcg booster'),
      micro('graded', 'Graded slabs', 'psa bgs cgc graded slab'),
      micro('sealed', 'Sealed boxes & packs', 'sealed box pack packs etb'),
    ],
  },
  {
    id: 'furniture',
    name: 'Furniture',
    search: 'furniture store',
    micros: [
      micro('seating', 'Chairs & seating', 'chair chairs stool stools bench armchair recliner'),
      micro('sofas', 'Sofas & loveseats', 'sofa couch loveseat sectional futon'),
      micro('tables', 'Tables', 'table desk nightstand console coffee side dining'),
      micro('storage', 'Storage & shelving', 'shelf shelves bookcase dresser cabinet wardrobe drawers credenza'),
      micro('beds', 'Beds & frames', 'bed frame headboard mattress crib'),
    ],
  },
  {
    id: 'lighting',
    name: 'Lamps & little lights',
    search: 'lighting store',
    micros: [
      micro('table-lamps', 'Table & desk lamps', 'lamp lamps desk table bedside'),
      micro('floor-lamps', 'Floor lamps', 'floor arc torchiere'),
      micro('pendants', 'Pendants & ceiling', 'pendant chandelier ceiling sconce'),
      micro('little-lights', 'Little lights', 'string fairy candle neon nightlight led lantern'),
    ],
  },
  {
    id: 'art',
    name: 'Statues & art',
    search: 'art and antiques shop',
    micros: [
      micro('statues', 'Statues & sculpture', 'statue statues sculpture bust figurine bronze'),
      micro('prints', 'Prints & posters', 'print poster lithograph photograph'),
      micro('paintings', 'Paintings', 'painting canvas oil acrylic watercolor'),
      micro('decor', 'Vases & decor', 'vase mirror rug ceramic pottery planter clock'),
    ],
  },
  {
    id: 'clothing',
    name: 'Clothing',
    search: 'clothing store',
    micros: [
      micro('outerwear', 'Jackets & coats', 'jacket coat parka puffer blazer vest'),
      micro('tops', 'Tops', 'shirt tee t-shirt hoodie sweater sweatshirt blouse jersey'),
      micro('bottoms', 'Pants & skirts', 'jeans pants trousers shorts skirt denim'),
      micro('shoes', 'Shoes & sneakers', 'shoes sneakers boots jordan jordans dunks heels loafers'),
      micro('bags', 'Bags & accessories', 'bag purse tote backpack hat cap belt scarf watch sunglasses'),
    ],
  },
  {
    id: 'electronics',
    name: 'Electronics',
    search: 'electronics store',
    micros: [
      micro('phones', 'Phones & tablets', 'phone iphone android pixel ipad tablet'),
      micro('computers', 'Computers', 'laptop macbook computer monitor keyboard mouse pc'),
      micro('audio', 'Audio', 'speaker speakers headphones earbuds airpods turntable record-player amp'),
      micro('gaming', 'Gaming', 'playstation ps5 ps4 xbox nintendo switch console controller'),
      micro('cameras', 'Cameras', 'camera lens polaroid gopro drone'),
    ],
  },
  {
    id: 'kitchen',
    name: 'Kitchen',
    search: 'kitchen supply store',
    micros: [
      micro('cookware', 'Pots & pans', 'pot pan skillet dutch wok cast-iron'),
      micro('appliances', 'Small appliances', 'blender mixer toaster kettle airfryer microwave instant'),
      micro('coffee', 'Coffee & tea gear', 'espresso coffee grinder french-press moka teapot'),
      micro('tableware', 'Plates, glasses & cutlery', 'plates bowls glasses mugs cutlery knives flatware dishes'),
    ],
  },
  {
    id: 'office',
    name: 'Office',
    search: 'office supply store',
    micros: [
      micro('office-seating', 'Office chairs', 'aeron ergonomic task office-chair'),
      micro('office-desks', 'Desks & workstations', 'standing workstation sit-stand'),
      micro('office-tech', 'Printers & office tech', 'printer scanner projector whiteboard shredder'),
      micro('office-supplies', 'Supplies & storage', 'filing binders organizer supplies'),
    ],
  },
  {
    id: 'restaurant-bar',
    name: 'Restaurant & bar pieces',
    search: 'restaurant supply store',
    micros: [
      micro('barware', 'Barware', 'shaker jigger barware cocktail decanter tap keg'),
      micro('bar-seating', 'Bar stools & booths', 'barstool barstools booth banquette'),
      micro('commercial-kitchen', 'Commercial kitchen', 'commercial fryer griddle range hood walk-in prep'),
      micro('signage', 'Signs & menus', 'sign signage menu chalkboard'),
    ],
  },
  {
    id: 'hotel',
    name: 'Hotel pieces',
    search: 'hotel liquidation furniture',
    micros: [
      micro('hotel-linens', 'Linens & towels', 'linens towels sheets duvet robe robes pillows'),
      micro('hotel-room', 'Room furniture', 'luggage-rack armoire minibar'),
      micro('hotel-lobby', 'Lobby pieces', 'lobby reception planter'),
    ],
  },
  {
    id: 'media',
    name: 'Books & media',
    search: 'bookstore record store',
    micros: [
      micro('books', 'Books', 'book books novel hardcover paperback comic comics manga'),
      micro('vinyl', 'Vinyl & records', 'vinyl record records lp cassette cd'),
      micro('games', 'Board games & puzzles', 'board-game boardgame puzzle chess catan lego'),
    ],
  },
  {
    id: 'other',
    name: 'Pieces of every kind',
    search: 'thrift store',
    micros: [
      micro('sports-gear', 'Sports & outdoors', 'bike bicycle skateboard surfboard tent golf weights yoga'),
      micro('instruments', 'Instruments', 'guitar bass piano keyboard-synth drum drums violin ukulele'),
      micro('kids', 'Kids & baby', 'stroller toy toys baby kids'),
      micro('everything-else', 'Everything else', ''),
    ],
  },
] as const

export type CategoryId = (typeof CATEGORIES)[number]['id']
export type MicroId = (typeof CATEGORIES)[number]['micros'][number]['id']

export function getMicro(id: string) {
  for (const c of CATEGORIES) {
    const m = c.micros.find((x) => x.id === id)
    if (m) return { ...m, category: c.id as CategoryId }
  }
  return undefined
}

const HOSPITALITY_KINDS: Record<string, CategoryId> = {
  bar: 'restaurant-bar',
  restaurant: 'restaurant-bar',
  cafe: 'restaurant-bar',
  hotel: 'hotel',
  office: 'office',
}

/** Beck's placement: fits a title into its category and micro category by keyword match. */
export function classifyItem(title: string, kind?: string, hint?: string) {
  const words = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
  const joined = words.join(' ')
  let best: { category: CategoryId; micro: MicroId; score: number } | null = null
  for (const c of CATEGORIES) {
    for (const m of c.micros) {
      let score = 0
      for (const w of m.words) {
        if (!w) continue
        if (w.includes('-') ? joined.includes(w.replace('-', ' ')) || words.includes(w) : words.includes(w)) {
          score += 2
        } else if (w.length > 4 && words.some((x) => x.startsWith(w) || w.startsWith(x) && x.length > 3)) {
          score += 1
        }
      }
      if (score === 0) continue
      if (hint === c.id) score += 1
      if (kind && HOSPITALITY_KINDS[kind] === c.id) score += 1
      if (!best || score > best.score) best = { category: c.id, micro: m.id as MicroId, score }
    }
  }
  if (best) return { category: best.category, micro: best.micro, matched: true }
  const fallbackCategory =
    (hint && isCategoryId(hint) ? hint : kind ? HOSPITALITY_KINDS[kind] : undefined) ?? 'other'
  const cat = CATEGORIES.find((c) => c.id === fallbackCategory)!
  const fallbackMicro = (cat.id === 'other' ? 'everything-else' : cat.micros[0].id) as MicroId
  return { category: cat.id as CategoryId, micro: fallbackMicro, matched: false }
}

export const TRADER_KINDS = [
  { id: 'person', name: 'Person', business: false },
  { id: 'family', name: 'Family refresh', business: false },
  { id: 'mover', name: 'Moving out', business: false },
  { id: 'office', name: 'Company / office', business: true },
  { id: 'cafe', name: 'Cafe', business: true },
  { id: 'bar', name: 'Bar', business: true },
  { id: 'restaurant', name: 'Restaurant', business: true },
  { id: 'hotel', name: 'Hotel', business: true },
  { id: 'shop', name: 'Shop / small business', business: true },
] as const

export type TraderKind = (typeof TRADER_KINDS)[number]['id']

export function getTraderKind(id: string) {
  return TRADER_KINDS.find((k) => k.id === id)
}

export function isTraderKind(id: unknown): id is TraderKind {
  return typeof id === 'string' && TRADER_KINDS.some((k) => k.id === id)
}

export const CONDITIONS = ['New', 'Like new', 'Good', 'Well loved'] as const
export type Condition = (typeof CONDITIONS)[number]

export function getNeighborhood(id: string) {
  return NEIGHBORHOODS.find((n) => n.id === id)
}

export function getCategory(id: string) {
  return CATEGORIES.find((c) => c.id === id)
}

export function isNeighborhoodId(id: unknown): id is NeighborhoodId {
  return typeof id === 'string' && NEIGHBORHOODS.some((n) => n.id === id)
}

export function isCategoryId(id: unknown): id is CategoryId {
  return typeof id === 'string' && CATEGORIES.some((c) => c.id === id)
}

export function milesBetween(a: NeighborhoodId, b: NeighborhoodId) {
  const na = getNeighborhood(a)!
  const nb = getNeighborhood(b)!
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(nb.lat - na.lat)
  const dLng = toRad(nb.lng - na.lng)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(na.lat)) * Math.cos(toRad(nb.lat)) * Math.sin(dLng / 2) ** 2
  return 3958.8 * 2 * Math.asin(Math.sqrt(h))
}

export function mapsSearchUrl(query: string) {
  return `https://www.google.com/maps/search/${encodeURIComponent(query)}`
}
