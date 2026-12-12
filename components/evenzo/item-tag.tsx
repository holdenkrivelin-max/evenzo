'use client'

import { useState } from 'react'
import { ArrowUpRight, BadgeCheck, MapPin, MessageCircle, Store } from 'lucide-react'
import { getCategory, getMicro, getNeighborhood, getTraderKind } from '@/lib/catalog'
import type { ItemTag } from '@/lib/types'
import { LiveDot, Pct, Trend } from './bits'
import { useAskExperts } from './ask-context'

export function ItemTagCard({
  item,
  onOffer,
  canOffer,
  busy,
}: {
  item: ItemTag
  onOffer?: (item: ItemTag) => void
  canOffer?: boolean
  busy?: boolean
}) {
  const [open, setOpen] = useState(false)
  const category = getCategory(item.category)
  const micro = getMicro(item.micro)
  const hood = getNeighborhood(item.owner.neighborhood)
  const kind = getTraderKind(item.owner.kind)
  const mine = !onOffer
  const askExperts = useAskExperts()
  const specs = [item.brand, item.size, item.weight].filter(Boolean).join(' · ')

  return (
    <article className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      {item.photoId && (
        <figure className="relative -mx-1 -mt-1 overflow-hidden rounded-lg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/photos/${item.photoId}`} alt={item.title} loading="lazy" className="aspect-[4/3] w-full object-cover" />
          <figcaption className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-black/65 px-2 py-1 text-[10px] text-live">
            <BadgeCheck className="size-3" aria-hidden="true" /> Product Tag · fresh in-app photo{item.photoAt ? ` · ${new Date(item.photoAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : ''}
          </figcaption>
        </figure>
      )}
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-xs text-muted-foreground">
            {category?.name} <span aria-hidden="true">›</span> {micro?.name}
          </p>
          <h3 className="text-pretty text-base font-semibold leading-snug">{item.title}</h3>
          <p className="text-xs text-muted-foreground">
            {item.condition} · value ref <span className="font-mono text-value">{item.valueRef}</span>
          </p>
          {specs && <p className="text-xs text-foreground/80">{specs}</p>}
        </div>
        {item.status === 'traded' ? (
          <span className="shrink-0 rounded-full bg-live/15 px-2 py-1 text-xs font-medium text-live">Traded</span>
        ) : (
          <span className="shrink-0 rounded-full bg-secondary px-2 py-1 font-mono text-xs text-muted-foreground">
            {item.offersReceived} offers
          </span>
        )}
      </header>

      <dl className="grid grid-cols-3 gap-2 rounded-lg bg-surface p-3">
        <div className="flex flex-col gap-1">
          <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">Today</dt>
          <dd><Pct value={item.microStat.dayShare} /></dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">This week</dt>
          <dd><Pct value={item.microStat.weekShare} /></dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">Likelihood</dt>
          <dd><Pct value={item.stat.likelihood} /></dd>
        </div>
        <div className="col-span-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2">
          <span className="text-xs text-muted-foreground">
            {category?.name}: <Pct value={item.stat.weekShare} label="wk" /> · <Pct value={item.stat.monthShare} label="mo" />
          </span>
          <Trend value={item.stat.trend} />
        </div>
      </dl>

      <div className="flex items-center gap-2 text-sm">
        <LiveDot on={item.owner.online} />
        <span className="font-medium">{item.owner.name}</span>
        {item.owner.tagVerified && <BadgeCheck className="size-4 text-live" aria-label="Verified tag" />}
        <span className="truncate text-xs text-muted-foreground">
          {kind?.name} · {hood?.name}
        </span>
      </div>

      {open && (
        <dl className="flex flex-col gap-2 text-sm">
          <TagRow label="Where they got it" value={item.acquiredFrom} />
          <TagRow label="Owner's story" value={item.story} />
          <TagRow label="Store" value={item.store} />
        </dl>
      )}

      <div className="flex flex-wrap gap-2">
        {item.storeUrl && (
          <a
            href={item.storeUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-border px-3 text-sm text-foreground"
          >
            <Store className="size-4" aria-hidden="true" /> Store
          </a>
        )}
        <a
          href={item.adjacentPlacesUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-border px-3 text-sm text-foreground"
        >
          <MapPin className="size-4" aria-hidden="true" /> Nearby places <ArrowUpRight className="size-3" aria-hidden="true" />
        </a>
        {askExperts && (
          <button
            type="button"
            onClick={() => askExperts({ item: item.title, category: item.category, micro: item.micro, brand: item.brand ?? '', size: item.size ?? '', weight: item.weight ?? '' })}
            className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-value/40 px-3 text-sm font-medium text-value"
          >
            <MessageCircle className="size-4" aria-hidden="true" /> Ask Beck &amp; Becka
          </button>
        )}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm text-muted-foreground"
        >
          {open ? 'Less' : 'Full tag'}
        </button>
      </div>

      {!mine && item.status === 'available' && (
        <button
          type="button"
          disabled={!canOffer || busy}
          onClick={() => onOffer?.(item)}
          className="min-h-12 rounded-lg bg-offer font-semibold text-offer-foreground transition-opacity disabled:opacity-50"
        >
          {busy ? 'Sending…' : canOffer ? 'Offer — one tap' : 'Put an item up to offer'}
        </button>
      )}
    </article>
  )
}

function TagRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="leading-relaxed">{value || <span className="text-muted-foreground">Not given by the owner</span>}</dd>
    </div>
  )
}
