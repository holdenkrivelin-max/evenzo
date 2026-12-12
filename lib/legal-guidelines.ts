// Evenzo Legal & Trade-Compliance Guidelines: universal rules + a tailored guideline for every catalog category.
// Shared by the server (HTTP 400 enforcement) and the client (listing strip + Legal & Trade Guidelines Hub).
import { CATEGORIES, getCategory, type CategoryId } from './catalog'

export const LEGAL_CHECKBOX = "I confirm this item is lawfully owned, authentic, legal to trade, and follows Evenzo's category guidelines."
export const LEGAL_ERROR = 'Confirm the Legal & Trade Guidelines first: the item must be lawfully owned, authentic, legal to trade and follow its category guidelines (legalGuidelinesAccepted must be true).'
export const LEGAL_HUB_PATH = '/legal'

export const UNIVERSAL_RULES = [
  { title: 'Trade-only', body: 'Items trade for items, one-for-one or many-for-many. No money of any kind: no rent, payment apps, transfers or add-on fees.' },
  { title: 'Lawful ownership', body: 'You own it, or you hold the legal right to trade it. Never list something that belongs to someone else.' },
  { title: 'Nothing stolen, counterfeit, recalled or prohibited', body: 'Zero stolen, counterfeit, replica, recalled or prohibited goods. If you are unsure, leave it off the floor.' },
  { title: 'Honest photos & item-specific descriptions', body: 'Real in-app photos of the actual item and a description with real specifics. Disclose flaws, repairs, missing parts and history.' },
  { title: 'Public Safe Trade Spot handoffs', body: 'Hand off at a verified public Safe Trade Spot, check in with I\u2019m Here, and pause with Safety Alert if anything feels wrong.' },
  { title: 'Evenzo\u2019s role', body: 'Evenzo connects traders. It is not a broker, insurer or legal advisor. Each trader is responsible for the legality, safety and accuracy of what they list.' },
] as const

export const PROHIBITED_ITEMS = [
  'Firearms, ammunition, explosives and weapons',
  'Controlled substances and prescription medications',
  'Alcohol, tobacco, vapes and e-liquids',
  'Stolen goods or items with unclear ownership',
  'Counterfeit, replica or "inspired-by" copies of branded goods',
  'Recalled or unsafe products',
  'Pirated or copied software, movies, music, games and ROMs',
  'Counterfeit currency and illegal artifacts (protected wildlife, ivory, looted antiquities)',
  'Carrier-blacklisted, reported-lost or iCloud / FRP-locked devices',
  'Vehicles or property with undisclosed liens or no clear title',
  'Opened sterile, biohazard or hazardous-material items',
] as const

export type LegalGroupId = 'sealed' | 'luxury' | 'apparel' | 'vehicle' | 'digital' | 'places' | 'collectible' | 'electronics' | 'tools' | 'home' | 'kids-pets'
export const LEGAL_GROUPS: { id: LegalGroupId; label: string; headline: string; rules: string[] }[] = [
  { id: 'sealed', label: 'Sealed & Safety-Sensitive', headline: 'New & untouched only', rules: [
    'New & Untouched only: factory-sealed, original packaging never opened.',
    'Unexpired: the Best-By / expiration date must be today or later and match the package.',
    'Non-prescription only: no prescription medication, controlled substances or opened sterile items.',
    'Not recalled: check FDA, CPSC and manufacturer recall notices before you list.',
  ] },
  { id: 'luxury', label: 'Watches, Jewelry & Luxury', headline: 'Authentic items only', rules: [
    'Authentic only: zero replicas, counterfeits or "inspired-by" copies.',
    'Disclose serial number, box, papers and service history honestly. Say what is missing.',
    'Disclose repairs, polishing, replaced parts and any stones or dials that are not original.',
    'Precious metals and gemstones must be described accurately (karat, material, treatments).',
  ] },
  { id: 'apparel', label: 'Apparel, Footwear & Accessories', headline: 'Authentic, clean & accurately described', rules: [
    'Authentic only: no replicas or counterfeit labels, designer or not.',
    'Clean, pest-free and odor-free; wash or clean before the handoff.',
    'Accurate size, brand, color and wear; show tags, box and flaws honestly.',
    'No fur, feathers or skins from protected species.',
  ] },
  { id: 'vehicle', label: 'Cars, Vehicles & Bikes', headline: 'Clear title & lawful transfer', rules: [
    'Lawful ownership with clear title or proof of ownership you can show.',
    'Obey NY DMV and local title, registration and plate transfer rules for the vehicle type.',
    'Disclose every lien, loan, salvage or rebuilt brand, accident history and open recall. Zero undisclosed liens.',
    'Disclose mileage, VIN and mechanical condition honestly; a test ride or drive happens only at a public Safe Trade Spot.',
  ] },
  { id: 'digital', label: 'Digital & Virtual Creations', headline: 'Original or transferable rights only', rules: [
    'You are the original creator, or you hold legally transferable rights to the work.',
    'Zero pirated software, movies, music, games or ROMs; no copyright or trademark infringement.',
    'State the file format, edition, license terms and proof of original ownership.',
    'Digital currencies and securities are not traded yet; they are part of the Future Blueprint.',
  ] },
  { id: 'places', label: 'Trading Places', headline: 'Reciprocal swaps with written permission', rules: [
    'Reciprocal swap only: your space for their space. No rent, no money, no commercial subletting.',
    'Written permission from your owner, landlord, co-op board or HOA before you list.',
    'Comply with NYC Local Law 18 and the NY Multiple Dwelling Law where they apply, plus lease and local housing rules.',
    'Insurance, property care and guest liability stay between the participating parties.',
  ] },
  { id: 'collectible', label: 'Collectibles, Cards, Coins & Art', headline: 'Authentic pieces, honest grading', rules: [
    'Authentic only: no counterfeit, reprinted-as-original or forged pieces.',
    'State raw vs graded slab honestly: grader, grade, cert number, COA and provenance when you have them.',
    'No counterfeit currency and no illegal artifacts (looted antiquities, ivory, protected wildlife items).',
    'Sealed product stays sealed and is described as sealed; opened product is described as opened.',
  ] },
  { id: 'electronics', label: 'Electronics & Devices', headline: 'Lawfully owned, working & not locked', rules: [
    'Lawfully owned only: no carrier-blacklisted, reported-lost or stolen devices.',
    'No iCloud, Google FRP or MDM / account-locked devices; sign out and reset before the handoff.',
    'Safe working disclosure: say what works, what does not, battery health and any damage.',
    'Not recalled: check CPSC and manufacturer notices for batteries, chargers and power adapters.',
  ] },
  { id: 'tools', label: 'Appliances, Tools & Equipment', headline: 'Safe, working & not recalled', rules: [
    'Lawfully owned and in safe working order; no frayed cords, gas leaks or missing guards.',
    'Safe working disclosure: describe what works, what does not and any repairs.',
    'Not recalled: check CPSC and manufacturer recall notices by model number.',
    'Fuel, solvents and other hazardous contents stay out of the handoff unless factory-sealed.',
  ] },
  { id: 'home', label: 'Home, Sports & Everyday Goods', headline: 'Clean, safe & accurately described', rules: [
    'Lawfully owned, clean, pest-free and odor-free.',
    'Accurate description: size, material, maker, wear and anything missing.',
    'Safe to use: not recalled, no structural damage, no mold, no bed bugs.',
    'No firearms, ammunition or weapons, and no alcohol or tobacco.',
  ] },
  { id: 'kids-pets', label: 'Kids, Baby & Pet Goods', headline: 'Safe for little ones & pets', rules: [
    'Safe and not recalled: check CPSC and FDA notices. No drop-side cribs, expired car seats or crashed seats.',
    'Consumables (formula, food, wipes, treats) are New & Untouched, factory-sealed and unexpired.',
    'Clean and sanitized; no missing parts, small-part hazards or loose batteries.',
    'No live animals; only supplies and gear.',
  ] },
]

type Entry = { group: LegalGroupId; focus: string }
const ENTRIES: Record<CategoryId, Entry> = {
  cards: { group: 'collectible', focus: 'Collectible toys, action figures, Funko Pop!, dolls and trading cards: authentic only (no bootleg or counterfeit figures), not on a toy recall list, and honestly described as sealed, carded, opened, raw or graded.' },
  furniture: { group: 'home', focus: 'Furniture: stable, no tip-over hazard or recalled model, no pests, mold or smoke damage. Disclose repairs and missing hardware.' },
  lighting: { group: 'tools', focus: 'Lamps and lights: safe wiring and cords, correct plugs and bulbs, no scorched sockets or exposed wire.' },
  art: { group: 'collectible', focus: 'Art, portraits and framed art: you hold the right to trade the work, state the artist and provenance, never pass off a print or copy as an original, and custom portraits are the creator\'s own work or lawfully transferable.' },
  'bags-luggage': { group: 'luxury', focus: 'Bags, wallets, luggage and travel gear: authentic only (Louis Vuitton, Hermès, Goyard, Rimowa and every other brand); disclose authenticity cards, dust bags, serial or date codes and any repairs. Travel gear is clean, odor-free and in safe working order.' },
  footwear: { group: 'apparel', focus: 'Shoes, sneakers and every kind of footwear (UGG, Timberland, Doc Martens, boots, heels, slippers, cleats and more): authentic pairs only, honest size and wear, original box named if included, clean and odor-free.' },
  holiday: { group: 'home', focus: 'Party, wedding, event and holiday decor: lights and cords in safe working order, no real flames or fireworks, no recalled items, and nothing taken from a venue without permission.' },
  clothing: { group: 'apparel', focus: 'Clothing, belts and wardrobe, including luxury and streetwear (Louis Vuitton, Gucci, Moncler, Canada Goose, Supreme and more): authentic only, clean and described by true size and condition. No fur from protected species.' },
  electronics: { group: 'electronics', focus: 'Electronics and tech: lawfully owned, unlocked, factory reset, with serial or IMEI available and a clear battery-health note.' },
  kitchen: { group: 'tools', focus: 'Kitchen and dining: food-safe, clean, no cracked glaze or chipped glass, appliances in safe working order and not recalled.' },
  office: { group: 'electronics', focus: 'Office, school and desk supplies: lawfully owned, wiped of company or personal data, and in safe working order. School and stationery supplies are clean and unexpired.' },
  'restaurant-bar': { group: 'home', focus: 'Restaurant and bar pieces: empty, clean, food-safe equipment only. No alcohol, no tobacco and nothing taken from a venue without permission.' },
  hotel: { group: 'home', focus: 'Hotel pieces: the business has the authority to trade this inventory. Nothing removed from a property without permission.' },
  movies: { group: 'collectible', focus: 'Vinyl records, CDs, DVDs, Blu-rays and VHS: original discs, tapes and pressings only. No burned, copied or bootleg media.' },
  media: { group: 'collectible', focus: 'Books, stationery, comics and magazines: original printings only, no photocopies or pirated copies; disclose editions and condition.' },
  'video-games': { group: 'electronics', focus: 'Video games and retro gaming: original cartridges and discs only. No pirated games, ROM carts or modded consoles with account locks.' },
  'hair-beauty': { group: 'sealed', focus: 'Hair, beauty and personal care: consumables, makeup, fragrance and hygiene items are New & Untouched, sealed and unexpired. Tools are cleaned.' },
  'dog-supplies': { group: 'kids-pets', focus: 'Dog supplies: gear is clean and safe; food and treats are sealed, unexpired and not on an FDA recall list. No live animals.' },
  'cat-supplies': { group: 'kids-pets', focus: 'Cat supplies: gear is clean and safe; food and litter are sealed and unexpired. No live animals.' },
  'food-snacks': { group: 'sealed', focus: 'Food, drinks and snacks: factory-sealed with a visible Best-By date, stored safely, never opened or homemade. No alcohol.' },
  'baby-kids': { group: 'kids-pets', focus: 'Baby and kids supplies: not recalled, car seats unexpired and never crashed, consumables sealed, no small-part hazards.' },
  'car-auto': { group: 'tools', focus: 'Car and auto supplies: parts fit and work as described, no recalled airbags, tires or child seats, fluids factory-sealed, no emissions-defeat devices.' },
  bedding: { group: 'home', focus: 'Bedding, bath and linens: freshly laundered or new, free of bed bugs, stains and odors. Mattresses must be clean and pest-free.' },
  jewelry: { group: 'luxury', focus: 'Jewelry and watches, including Tiffany, Cartier, Patek Philippe, TAG Heuer, Rolex and every luxury brand: authentic only, with the reference or model, serial, box, papers and service history disclosed honestly.' },
  medical: { group: 'sealed', focus: 'Medical equipment and unused hospital supplies: New & Untouched in sealed packaging, unexpired, non-prescription and not recalled. No opened sterile items.' },
  sports: { group: 'home', focus: 'Sports, fitness, outdoor, golf and fishing gear: protective gear such as helmets is uncracked and not recalled. No firearms, ammunition or weapons, and no regulated fishing gear that needs a license to transfer.' },
  music: { group: 'electronics', focus: 'Instruments, DJ, studio and pro audio gear: lawfully owned, working as described, and no software licenses that cannot be transferred.' },
  'home-improvement': { group: 'tools', focus: 'Home improvement, tools and hardware: safe working order, guards in place, batteries not recalled, paints and chemicals factory-sealed.' },
  marine: { group: 'vehicle', focus: 'Sailing, boating and marine gear: boats and trailers need clear title and registration; life jackets and flares must be unexpired and serviceable.' },
  vehicles: { group: 'vehicle', focus: 'Vehicles and rides: cars, motorcycles, scooters, e-bikes and bicycles with clear title or proof of ownership and NY DMV-compliant transfer.' },
  coins: { group: 'collectible', focus: 'Collectible and minted coins: genuine pieces only, grade and mint described honestly, no counterfeit currency or illegal artifacts.' },
  printing: { group: 'electronics', focus: 'Printers and print supplies: unopened ink, toner and paper stay sealed; printers are working, reset and not recalled.' },
  digital: { group: 'digital', focus: 'Digital and virtual creations: digital prints, first-edition artwork and cards that you created or can legally transfer.' },
  'sports-memorabilia': { group: 'collectible', focus: 'Sports memorabilia and jerseys: authentic only, with the COA, authenticator (JSA, PSA/DNA, Beckett, Fanatics) and game-worn or team-issued provenance disclosed honestly. No forged signatures, replicas passed off as authentic or items taken from a team without permission.' },
  'gloves-winter': { group: 'apparel', focus: 'Gloves, scarves and winter accessories: clean, odor-free and accurately sized; authentic if designer. Real leather and fur are described honestly and never come from protected species.' },
  eyewear: { group: 'apparel', focus: 'Men\'s and women\'s glasses, eyeglasses and sunglasses, designer or not (Cartier, Gucci, Prada, Tom Ford, Chanel, Dior, Ray-Ban, Oakley and more): authentic only, with brand, model and size disclosed. Clean, honest about scratches, and prescription lenses are described accurately.' },
  garden: { group: 'home', focus: 'Patio, lawn, garden and plants: furniture is stable and rust-free, plants are healthy and pest-free, no invasive or regulated species, and pesticides, fertilizer and fuel stay out unless factory-sealed.' },
  crafts: { group: 'home', focus: 'Crafts, sewing, fabrics, yarn and DIY supplies: clean, smoke-free and pest-free, machines in safe working order with cords intact, and kits or patterns are complete and original (no copied patterns).' },
  'games-puzzles': { group: 'home', focus: 'Board games, puzzles and tabletop games: original editions only, with missing pieces disclosed honestly and no photocopied or pirated rulebooks, boards or miniatures.' },
  photography: { group: 'electronics', focus: 'Photography, cameras, lenses and film gear: lawfully owned, working as described, with serial number, shutter count and any lens fungus or scratches disclosed honestly. Drones follow FAA registration rules.' },
  antiques: { group: 'collectible', focus: 'Antiques, estate pieces and vintage curiosities: lawfully owned with honest provenance, and no ivory, protected wildlife items, looted antiquities or recalled items. Describe repairs and restoration truthfully.' },
  'trading-places': { group: 'places', focus: 'Trading Places: home, apartment, stay and studio swaps that stay aligned with the required placesLegalAccepted confirmation.' },
  other: { group: 'home', focus: 'Everything Else (Legal Trade): any lawful item outside the standard buckets must be lawfully owned, authentic, clean, safe and accurately described, and never on the prohibited list.' },
}

export interface LegalGuideline {
  categoryId: CategoryId
  categoryName: string
  groupId: LegalGroupId
  groupLabel: string
  headline: string
  /** Full category rules for the Hub. */
  rules: string[]
  /** Short rules for the listing-form strip. */
  short: string[]
}

export function legalGuidelineFor(categoryId: string | null | undefined): LegalGuideline | null {
  const cat = categoryId ? getCategory(categoryId) : undefined
  const entry = cat ? ENTRIES[cat.id as CategoryId] : undefined
  if (!cat || !entry) return null
  const g = LEGAL_GROUPS.find((x) => x.id === entry.group)!
  const rules = [entry.focus, ...g.rules]
  return { categoryId: cat.id as CategoryId, categoryName: cat.name, groupId: g.id, groupLabel: g.label, headline: g.headline, rules, short: [entry.focus, ...g.rules.slice(0, 2)] }
}

export const allLegalGuidelines = () => CATEGORIES.map((c) => legalGuidelineFor(c.id)!)

/** Programmatic coverage check: every catalog category resolves a tailored, non-empty guideline. */
export function legalCoverage() {
  const missing = CATEGORIES.filter((c) => { const g = legalGuidelineFor(c.id); return !g || !g.rules.length || !g.short.length || !g.headline }).map((c) => c.id)
  return { total: CATEGORIES.length, covered: CATEGORIES.length - missing.length, missing }
}
