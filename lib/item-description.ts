// Shared (server + client) item-specific description rules: every listing needs concrete, useful details.
export type DescriptionResult = { ok: true } | { ok: false; reason: string }

export const DESCRIPTION_MIN = 20

const FILLER_PHRASES = [
  'good condition', 'great condition', 'excellent condition', 'nice item', 'item for trade', 'for trade', 'message me', 'dm me', 'ask me',
  'see photo', 'see photos', 'see pic', 'see pics', 'see picture', 'see pictures', 'check photo', 'check photos', 'check pics', 'brand new', 'lightly used',
  'like new', 'n/a', 'make an offer', 'will trade', 'open to offers', 'working condition', 'works great', 'works fine',
]
const FILLER_WORDS = new Set([
  'good', 'great', 'excellent', 'nice', 'item', 'items', 'thing', 'stuff', 'trade', 'trades', 'trading', 'message', 'msg', 'dm', 'pm', 'ask', 'see', 'photo', 'photos', 'pic', 'pics',
  'picture', 'pictures', 'check', 'brand', 'new', 'lightly', 'used', 'like', 'condition', 'none', 'na', 'make', 'offer', 'offers', 'will', 'test', 'testing', 'asdf', 'qwerty',
  'works', 'working', 'fine', 'ok', 'okay', 'perfect', 'cool', 'awesome', 'amazing', 'beautiful', 'selling', 'looking', 'open', 'interested', 'details', 'info', 'more', 'above', 'below', 'listing',
  'a', 'an', 'the', 'is', 'it', 'its', 'this', 'that', 'my', 'me', 'i', 'you', 'your', 'in', 'on', 'of', 'to', 'for', 'and', 'or', 'with', 'are', 'be', 'so', 'very', 'really', 'just', 'at', 'if', 'but', 'has', 'have', 'as', 'we', 'us', 'can', 'please', 'pls',
])

function words(s: string): string[] {
  return s.toLowerCase().replace(/[\u2019']/g, '').split(/[^a-z0-9]+/).filter(Boolean)
}
const isRealWord = (w: string) => !/^(.)\1+$/.test(w) && (/^\d+$/.test(w) || /[aeiouy]/.test(w) || w.length <= 3) && !/(.)\1{3,}/.test(w)

export function validateItemDescription(text: string, opts: { title?: string; category?: string } = {}): DescriptionResult {
  const prompt = getDescriptionPrompt(opts.category)
  const t = (typeof text === 'string' ? text : '').replace(/\s+/g, ' ').trim()
  if (!t) return { ok: false, reason: 'Describe this item with real specifics. ' + prompt }
  if (t.length < DESCRIPTION_MIN) return { ok: false, reason: `Add more detail (at least ${DESCRIPTION_MIN} characters) so traders know exactly what this is. ${prompt}` }
  const all = words(t)
  const real = new Set(all.filter(isRealWord))
  if (real.size < 4) return { ok: false, reason: 'Use at least 4 different real words to describe the item — not repeated letters or one word over and over. ' + prompt }
  const title = (opts.title ?? '').replace(/\s+/g, ' ').trim().toLowerCase()
  const norm = t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
  const titleNorm = title.replace(/[^a-z0-9]+/g, ' ').trim()
  if (titleNorm && norm === titleNorm) return { ok: false, reason: 'The description just repeats the title. Add details the title does not already say. ' + prompt }
  let stripped = ' ' + norm + ' '
  for (const p of FILLER_PHRASES) stripped = stripped.split(' ' + p.replace(/[^a-z0-9]+/g, ' ').trim() + ' ').join('  ')
  const titleWords = new Set(words(title))
  const specific = words(stripped).filter((w) => !FILLER_WORDS.has(w) && !titleWords.has(w) && isRealWord(w))
  const generic = words(stripped).filter((w) => !FILLER_WORDS.has(w) && isRealWord(w))
  if (generic.length < 2) return { ok: false, reason: 'That is generic filler ("good condition", "see photo", "message me" and similar say nothing about the item). Describe the item itself. ' + prompt }
  if (titleWords.size && specific.length < 2) return { ok: false, reason: 'The description only repeats the title. Add details the title does not already say. ' + prompt }
  return { ok: true }
}

/** Returns an error message, or null when the description is specific enough. */
export function descriptionProblem(text: unknown, opts: { title?: string; category?: string } = {}): string | null {
  const r = validateItemDescription(typeof text === 'string' ? text : '', opts)
  return r.ok ? null : r.reason
}

export const CATEGORY_PROMPTS: Record<string, string> = {
  'sports-memorabilia': 'Include the sport, team and player, year / era, size, game-worn or retail, and any COA / authenticator (JSA, PSA/DNA, Beckett).',
  'gloves-winter': 'Include the size, material (leather, wool, fleece), lining, color, brand and wear.',
  eyewear: 'Include men\'s or women\'s, brand, model, frame / lens size, lens type (prescription, polarized, blue-light, tint), case included and any scratches.',
  garden: 'Include the type or species, size / dimensions, material, condition and anything included (pots, cushions, hardware).',
  crafts: 'Include the material or fiber, yardage / quantity, brand, project type and whether it is new, partial or complete.',
  'games-puzzles': 'Include the title, edition / year, piece count, whether it is complete and the box and piece condition.',
  photography: 'Include the brand, model, mount, shutter count or film format, working condition and what accessories are included.',
  antiques: 'Include the maker, era / age, materials, dimensions, provenance and any repairs or restoration.',
  footwear: 'Include the brand, model, size (US), color, width, wear level and whether the box is included.',
  jewelry: 'Include the brand, model / reference, material, sizing, authenticity / serial number and box / papers.',
  'bags-luggage': 'Include the brand, model, size, material, color, serial / date code, wear and dust bag or box.',
  clothing: 'Include the size (belts: length / waist size), brand, color, material, fit, wear and whether tags are included.',
  holiday: 'Include the occasion or theme, quantity, size, material and whether lights and cords work.',
  sports: 'Include the sport, brand, size, model year, wear and whether it is complete.',
  music: 'Include the brand, model, year, working condition, serial number and any case or accessories included.',
  office: 'Include the brand, model, dimensions, working condition and what is included.',
  movies: 'Include the title, artist / film, format and pressing / edition, condition of media and sleeve, and whether it is sealed.',
  cards: 'Include the character / franchise, brand (Funko, Hot Toys, NECA, Capcom, LEGO), item or set number, year, sealed / carded or opened, and any grade / COA.',
  art: 'Include the artist or subject, medium, dimensions, framed or unframed, year, edition / signature and provenance.',
  furniture: 'Include the type, maker, dimensions, material, color and any wear or repairs.',
  lighting: 'Include the type, dimensions, bulb / wattage, cord condition and whether it works.',
  kitchen: 'Include the brand, model, size / capacity, material and whether it is complete and working.',
  'restaurant-bar': 'Include the item, brand, dimensions, material, working condition and quantity.',
  hotel: 'Include the item, quantity, dimensions, material and condition.',
  media: 'Include the title, author / artist, edition or printing, year and condition.',
  'hair-beauty': 'Include the brand, product, size, shade, expiration date and that it is factory-sealed.',
  'dog-supplies': 'Include the brand, size, material, wear and whether it is sealed and unexpired if a consumable.',
  'cat-supplies': 'Include the brand, size, material, wear and whether it is sealed and unexpired if a consumable.',
  'food-snacks': 'Include the brand, flavor, size, quantity, Best-By date and that it is factory-sealed.',
  bedding: 'Include the size, material, thread count, color and that it is freshly laundered or new.',
  medical: 'Include the brand, model, size, expiration date and that it is new and factory-sealed.',
  'home-improvement': 'Include the brand, model, size, power source, working condition and what is included.',
  electronics: 'Include the brand, model number, specs / storage, working condition, battery health and cables / accessories included.',
  'video-games': 'Include the console or platform, title / model, region, working condition, controllers and whether discs / cartridges are complete with case.',
  'baby-kids': 'Include the brand, model, age / size range, expiration or manufacture date (car seats), wear and that it is clean and recall-free.',
  'car-auto': 'Include the part or accessory, brand, fitment (year / make / model), size and wear.',
  marine: 'Include the item, brand, model, size, hours or wear, working condition and what is included.',
  vehicles: 'Include the year, make, model, mileage, VIN / title status, service history and any flaws.',
  coins: 'Include the coin or note, year, mint mark, denomination, grade (PCGS / NGC) or raw condition and holder / COA.',
  printing: 'Include the brand, model, print type (laser, inkjet, 3D), working condition, ink / toner level and cables included.',
  digital: 'Include the file format, resolution / license rights, edition details and proof of original ownership.',
  'trading-places': 'Include the neighborhood, rooms, swap dates, guest / pet / smoking rules and access details.',
  other: 'Include what the item is, brand / maker, size or dimensions, exact wear / condition and what is included.',
}

const PROMPTS: { test: RegExp; prompt: string }[] = [
  { test: /trading.?places|\bplaces\b|apartment|house swap|stay|studio swap/, prompt: 'Include the neighborhood, rooms, swap dates, guest / pet / smoking rules and access details.' },
  { test: /digital|virtual/, prompt: 'Include the file format, resolution / license rights, edition details and proof of original ownership.' },
  
  { test: /vehicle|\bcars?\b|\bauto|bike|bicycle|motorcycle|scooter|\bboats?\b|marine/, prompt: 'Include the year, make, model, mileage, title / service history and any flaws.' },
  { test: /watch|jewel|ring|necklace|bracelet|eyewear/, prompt: 'Include the brand, model / reference, material, sizing, authenticity / serial number and box / papers.' },
  { test: /card|collect|coin|memorabilia|comic|vinyl|record/, prompt: 'Include the year, set / edition, player or subject, grade or raw condition and any COA / authenticity.' },
  { test: /electronic|gaming|game|printer|printing|camera|phone|laptop|computer|console|tablet|audio|music/, prompt: 'Include the model number, specs / storage, working condition, battery / ink health and cables / accessories included.' },
  { test: /cloth|coat|jacket|sneaker|shoe|footwear|boot|baby|kid|apparel|dress|shirt|pants|bag|handbag/, prompt: 'Include the size, brand, color, fit, wear and whether tags / box are included.' },
]
export const DEFAULT_PROMPT = 'Include the brand / maker, size or dimensions, exact wear / condition and what is included.'

/** Concise category-tailored prompt for what a good description includes. Accepts a category id, name or micro name. */
export function getDescriptionPrompt(category?: string): string {
  const c = (category ?? '').toLowerCase()
  const exact = CATEGORY_PROMPTS[c]
  if (exact) return exact
  return PROMPTS.find((p) => p.test.test(c))?.prompt ?? DEFAULT_PROMPT
}
