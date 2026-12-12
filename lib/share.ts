// Universal Share: deep-link paths + trade-only share copy, used by the client Share sheet and the server OG tags.
export type ShareKind = 'listing' | 'tag' | 'category' | 'micro' | 'trader' | 'business' | 'stamp'

export interface ShareSpec {
  /** Site-relative deep link, e.g. /?category=gaming */
  path: string
  title: string
  text: string
  card: { kicker: string; title: string; line: string }
}

export const SHARE_LINE = '100% Trade-Only · $0 Cash'
const enc = encodeURIComponent

/** Small Business vs Business vs Showroom wording for a trader kind. */
export function businessShareLabel(kind?: string | null) {
  if (kind === 'showroom') return { button: 'Share Showroom', noun: 'Showroom' }
  if (kind && ['local-business', 'studio', 'vintage-shop', 'cafe', 'shop'].includes(kind)) return { button: 'Share Small Business Tag', noun: 'Small Business' }
  return { button: 'Share Business Tag', noun: 'Business' }
}

export function sharePath(kind: ShareKind, id: string, micro?: string) {
  switch (kind) {
    case 'listing': return '/?listing=' + enc(id)
    case 'tag': return '/?tag=' + enc(id)
    case 'category': return '/?category=' + enc(id)
    case 'micro': return '/?category=' + enc(id) + '&micro=' + enc(micro ?? '')
    case 'business': return '/?business=' + enc(id)
    case 'stamp': return '/?stamp=' + enc(id)
    default: return '/?trader=' + enc(id)
  }
}

/** Builds the share copy for any shareable thing. `name` is the item / category / trader title. */
export function makeShare(kind: ShareKind, p: { id: string; micro?: string; name: string; by?: string; noun?: string; mode?: 'floor' | 'profile' }): ShareSpec {
  const path = sharePath(kind, p.id, p.micro)
  const by = p.by ? ' from ' + p.by : ''
  switch (kind) {
    case 'listing':
      return { path, title: p.name + ' — up for trade on Evenzo', text: p.name + ' is up for trade on Evenzo' + by + '. ' + SHARE_LINE + '.', card: { kicker: 'UP FOR TRADE', title: p.name, line: SHARE_LINE } }
    case 'tag':
      return { path, title: 'Digital Product Tag — ' + p.name, text: 'Check the Digital Product Tag on ' + p.name + ' — real photo, full story, trade-only on Evenzo. ' + SHARE_LINE + '.', card: { kicker: 'DIGITAL PRODUCT TAG', title: p.name, line: SHARE_LINE } }
    case 'category':
      return { path, title: p.name + ' — trade it on Evenzo', text: 'Swap ' + p.name + ' with neighbors on Evenzo. ' + SHARE_LINE + '.', card: { kicker: 'EVENZO CATEGORY', title: p.name, line: SHARE_LINE } }
    case 'micro':
      return { path, title: p.name + ' — trade it on Evenzo', text: 'Swap ' + p.name + ' with neighbors on Evenzo. ' + SHARE_LINE + '.', card: { kicker: 'EVENZO MICRO-CATEGORY', title: p.name, line: SHARE_LINE } }
    case 'business':
      return { path, title: p.name + ' — ' + (p.noun ?? 'Business') + ' on Evenzo', text: p.name + ' trades on Evenzo — ' + (p.noun ?? 'Business') + ' Tag, verified. ' + SHARE_LINE + '.', card: { kicker: (p.noun ?? 'Business').toUpperCase() + ' TAG', title: p.name, line: SHARE_LINE } }
    case 'stamp':
      return { path, title: 'Just swapped on Evenzo — zero cash, zero middlemen', text: 'Just swapped on Evenzo — zero cash, zero middlemen' + (p.name ? ': ' + p.name : '') + '.', card: { kicker: 'TRADE STAMP', title: p.name || 'Just swapped on Evenzo', line: 'Zero cash · zero middlemen' } }
    default:
      return p.mode === 'floor'
        ? { path, title: p.name + "'s floor on Evenzo", text: 'See what ' + p.name + ' is trading on Evenzo. ' + SHARE_LINE + '.', card: { kicker: 'MY FLOOR', title: p.name + "'s floor", line: SHARE_LINE } }
        : { path, title: p.name + ' on Evenzo', text: p.name + ' is trading on Evenzo — verified Digital ID Tag. ' + SHARE_LINE + '.', card: { kicker: 'DIGITAL TAG', title: p.name, line: SHARE_LINE } }
  }
}
