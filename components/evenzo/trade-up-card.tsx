'use client'

import { TraderItemsDropdown } from './trader-items-dropdown'
import { getCategory, getNeighborhood } from '@/lib/catalog'
import type { ItemTag, TradeUpRead } from '@/lib/types'
import { Avatar } from './avatar'

/** "What you could trade up for": real live floor / Drop pieces valued ~15%–55% above your item. Honest empty state. */
export function TradeUpCard({ read, basis, onOffer, canOffer, busyId }: { read: TradeUpRead; basis?: string | null; onOffer?: (item: ItemTag) => void; canOffer?: boolean; busyId?: string | null }) {
  return (
    <section aria-label="What you could trade up for" className="flex min-w-0 flex-col gap-2 rounded-xl border border-offer/40 bg-offer/5 p-3" data-testid="trade-up">
      <p className="text-[11px] font-semibold uppercase tracking-widest text-offer">What you could trade up for</p>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Pieces valued {read.lo}–{read.hi} (about 15%–55% above {read.yourTitle ? '“' + read.yourTitle + '” at ' : 'your '}ref {read.yourRef}{basis ? ', from ' + basis : ''}).
      </p>
      {read.rows.length === 0 ? (
        <p className="text-sm leading-relaxed text-foreground/80" data-testid="trade-up-empty">{read.empty}</p>
      ) : (
        <ul className="flex flex-col gap-2" data-testid="trade-up-list">
          {read.rows.map((r) => (
            <li key={r.item.id} className="flex min-w-0 flex-col gap-1 rounded-lg bg-card p-3 text-sm">
              <span className="break-words font-medium">{r.item.title}</span>
              <span className="break-words text-xs text-muted-foreground">
                {getCategory(r.item.category)?.name} · <Avatar trader={r.item.owner} size={16} className="mr-1 align-middle" />{r.item.owner.name} <TraderItemsDropdown trader={r.item.owner} /> · {getNeighborhood(r.item.owner.neighborhood)?.name}
                {r.drop ? ' · in Drop: ' + r.drop.title : ''}
              </span>
              <span className="text-xs">
                ref <span className="font-mono text-value">{r.item.valueRef}</span> · <span className="font-semibold text-offer">+{r.upPct}% up</span> · {r.gapPct}% gap ·{' '}
                <span className="font-mono">{r.likelihood === null ? 'no go-through % yet' : r.likelihood + '% go-through'}</span>
              </span>
              {onOffer && !r.drop && (
                <button type="button" disabled={!canOffer || busyId === r.item.id} onClick={() => onOffer(r.item)} className="mt-1 min-h-11 rounded-lg border border-offer/50 text-sm font-semibold text-offer disabled:opacity-50">
                  {canOffer ? 'Offer toward this' : 'Put an item up to offer'}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
