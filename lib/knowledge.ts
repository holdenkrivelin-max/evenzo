// Beck & Becka's catalog knowledge: every category, micro-category, brand and product type Evenzo knows,
// read straight from lib/catalog.ts + lib/brand-directory.ts. This is reference knowledge only — live floor numbers
// (counts, likelihoods, times) still come strictly from real activity.
import { CATEGORIES, getCategory, getMicro, type CategoryId, type MicroId } from './catalog'
import { BRAND_DIRECTORY, brandCategories, directoryStats } from './brand-directory'

const norm = (s: string) => ' ' + s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' '

export function knowledgeStats() {
  const d = directoryStats()
  return { categories: CATEGORIES.length, micros: CATEGORIES.reduce((n, c) => n + c.micros.length, 0), brands: d.brands, products: d.products }
}

const PRODUCTS: { name: string; key: string; category: string }[] = Object.values(BRAND_DIRECTORY)
  .flatMap((d) => d.products.map((p) => ({ name: p, key: norm(p), category: d.category })))
  .filter((p) => p.key.trim().length > 3)
  .sort((a, b) => b.key.length - a.key.length)

export interface KnowledgeHit {
  brands: { brand: string; categories: CategoryId[] }[]
  products: { product: string; category: CategoryId }[]
  categories: CategoryId[]
  micros: MicroId[]
}

/** Every catalog category, micro-category, directory brand and product type named in a question. */
export function knowledgeFor(text: string): KnowledgeHit {
  const hay = norm(text)
  const brands = brandCategories(text).slice(0, 3).map((b) => ({ brand: b.brand, categories: b.categories as CategoryId[] }))
  const products: KnowledgeHit['products'] = []
  let rest = hay
  for (const p of PRODUCTS) {
    if (products.length >= 3) break
    const plural = p.key.replace(/ $/, 's ')
    if (rest.includes(p.key) || rest.includes(plural)) { products.push({ product: p.name, category: p.category as CategoryId }); rest = rest.split(p.key).join('  ').split(plural).join('  ') }
  }
  const categories = CATEGORIES.filter((c) => hay.includes(norm(c.name)) || hay.includes(norm(c.id.replace(/-/g, ' ')))).map((c) => c.id as CategoryId)
  const micros = CATEGORIES.flatMap((c) => c.micros).filter((m) => hay.includes(norm(m.name))).map((m) => m.id as MicroId).slice(0, 3)
  return { brands, products, categories, micros }
}

/** One plain line Beck & Becka add when a question names known brands or product types. */
export function knowledgeLine(text: string): string | null {
  const k = knowledgeFor(text)
  const parts: string[] = []
  for (const b of k.brands) parts.push(b.brand + ' → ' + b.categories.map((c) => getCategory(c)?.name ?? c).join(' / '))
  for (const p of k.products) parts.push(p.product + ' → ' + (getCategory(p.category)?.name ?? p.category))
  if (!parts.length) for (const m of k.micros) { const mi = getMicro(m); if (mi) parts.push(mi.name + ' → ' + (getCategory(mi.category)?.name ?? mi.category)) }
  if (!parts.length) return null
  return 'Beck & Becka know it: ' + parts.slice(0, 4).join('; ') + '.'
}
