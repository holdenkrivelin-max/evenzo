'use client'

import { TraderItemsDropdown } from './trader-items-dropdown'
import { useState } from 'react'
import { ArrowUpRight, BadgeCheck, MapPin, MessageCircle, Store } from 'lucide-react'
import { brandLabel, getCategory, getMicro, getNeighborhood, getTraderKind, isExpired } from '@/lib/catalog'
import type { ItemTag } from '@/lib/types'
import { LiveDot, Pct, Trend } from './bits'
import { Avatar, PerkBadge } from './avatar'
import { BusinessBadge } from './business-badge'
import { useAskExperts } from './ask-context'
import { QueueStrip } from './queue-view'
import { ShareButton } from './share'
import { businessShareLabel } from '@/lib/share'
import { isBusinessTrader } from './business-badge'

export function ItemTagCard({
  item,
  onOffer,
  canOffer,
  busy,
  hideExperts,
}: {
  item: ItemTag
  onOffer?: (item: ItemTag) => void
  canOffer?: boolean
  busy?: boolean
  hideExperts?: boolean
}) {
  const [open, setOpen] = useState(false)
  const category = getCategory(item.category)
  const micro = getMicro(item.micro)
  const hood = getNeighborhood(item.owner.neighborhood)
  const kind = getTraderKind(item.owner.kind)
  const mine = !onOffer
  const askExperts = useAskExperts()
  const specs = [item.size, item.weight].filter(Boolean).join(' · ')
  const showFacts = item.category === 'clothing' || !!item.fitNotes || (item.tradeHistory?.length ?? 0) > 0

  return (
    <article className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      {item.photoId && (
        <figure className="relative -mx-1 -mt-1 overflow-hidden rounded-lg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/photos/${item.photoId}`} alt={item.title} loading="lazy" className="aspect-[4/3] w-full object-cover" />
          <figcaption className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-black/65 px-2 py-1 text-xs text-live">
            <BadgeCheck className="size-3" aria-hidden="true" /> Product Tag · fresh in-app photo{item.photoAt ? ` · ${new Date(item.photoAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : ''}
          </figcaption>
        </figure>
      )}
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <BusinessBadge trader={item.owner} /> {category?.name} <span aria-hidden="true">›</span> {micro?.name}
          </p>
          <h3 className="text-pretty text-base font-semibold leading-snug">{item.title}</h3>
          {item.brand && <p><span data-testid="brand-pill" className="inline-flex max-w-full items-center truncate rounded-full border border-value/40 bg-value/10 px-2.5 py-1 text-xs font-medium text-value">{item.brand}</span></p>}
          <p data-testid="tag-verification" data-verified={item.tagVerification?.verified ? '1' : '0'} className={item.tagVerification?.verified ? 'inline-flex w-fit max-w-full items-center gap-1 rounded-full border border-live/50 bg-live/10 px-2.5 py-1 text-xs font-semibold text-live' : 'inline-flex w-fit max-w-full items-center gap-1 rounded-full border border-offer/50 bg-offer/10 px-2.5 py-1 text-xs font-semibold text-offer'}>
            <BadgeCheck className="size-3.5 shrink-0" aria-hidden="true" /> Digital Product Tag · {item.tagVerification?.label ?? 'Verification pending'}
          </p>
          <p className="text-xs text-muted-foreground">
            {item.condition} · value ref <span className="font-mono text-value">{item.valueRef}</span>
          </p>
          {specs && !showFacts && <p className="text-xs text-foreground/80">{specs}</p>}
          {item.fitNotes && !showFacts && <p className="break-words text-xs text-foreground/80">Fit: {item.fitNotes}</p>}
          {item.inDrop && <p className="text-xs font-semibold text-offer">Entered in a Drop · {item.inDrop.title}</p>}
        </div>
        {item.status === 'traded' ? (
          <span className="shrink-0 rounded-full bg-live/15 px-2 py-1 text-xs font-medium text-live">Traded</span>
        ) : (
          <span className="shrink-0 rounded-full bg-secondary px-2 py-1 font-mono text-xs text-muted-foreground">
            {item.offersReceived} offers
          </span>
        )}
      </header>

      {item.story && (
        <blockquote data-testid="item-story" className="rounded-lg border-l-4 border-offer bg-offer/10 px-3 py-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-offer">Story &amp; significance</p>
          <p className="mt-1 break-words text-sm leading-relaxed text-foreground">{item.story}</p>
        </blockquote>
      )}

      <ItemSpecs item={item} showBrand={!showFacts} />

      {showFacts && <PieceFacts item={item} compact />}

      <dl className="grid grid-cols-3 gap-2 rounded-lg bg-surface p-3">
        <div className="flex flex-col gap-1">
          <dt className="text-xs uppercase tracking-wider text-muted-foreground">Today</dt>
          <dd><Pct value={item.microStat.dayShare} /></dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-xs uppercase tracking-wider text-muted-foreground">This week</dt>
          <dd><Pct value={item.microStat.weekShare} /></dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-xs uppercase tracking-wider text-muted-foreground">Likelihood</dt>
          <dd><Pct value={item.stat.likelihood} /></dd>
        </div>
        <div className="col-span-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2">
          <span className="text-xs text-muted-foreground">
            {category?.name}: <Pct value={item.stat.weekShare} label="wk" /> · <Pct value={item.stat.monthShare} label="mo" />
          </span>
          <Trend value={item.stat.trend} />
        </div>
      </dl>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Avatar trader={item.owner} size={28} />
        <LiveDot on={item.owner.online} />
        <span className="font-medium">{item.owner.name}</span>
        {item.owner.tagVerified && <BadgeCheck className="size-4 shrink-0 text-live" aria-label="Verified tag" />}
        <PerkBadge tier={item.owner.consistencyTier} spotlight />
        <TraderItemsDropdown trader={item.owner} />
        <span className="truncate text-xs text-muted-foreground">
          {kind?.name} · {hood?.name}
        </span>
      </div>

      {open && (
        <dl className="flex flex-col gap-2 text-sm">
          <TagRow label="Where they got it" value={item.acquiredFrom} />
          <TagRow label="Store" value={item.store} />
          {item.guidelineSummary && <TagRow label="Guidelines confirmed" value={item.guidelineSummary} />}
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
        <ShareButton kind="listing" id={item.id} name={item.title} by={item.owner.name} label="Share Listing" testid="share-listing" />
        <ShareButton kind="tag" id={item.id} name={item.title} label="Share Digital Tag" testid="share-digital-tag" />
        {isBusinessTrader(item.owner) && (
          <ShareButton kind="business" id={item.owner.id} name={item.owner.businessName || item.owner.name} noun={businessShareLabel(item.owner.kind).noun} label={businessShareLabel(item.owner.kind).button} testid="share-business" />
        )}
        {askExperts && !hideExperts && (
          <>
            <button
              type="button"
              onClick={() => askExperts({ item: item.title, category: item.category, micro: item.micro, brand: item.brand ?? '', size: item.size ?? '', weight: item.weight ?? '', valueRef: item.valueRef, model: item.model ?? '', year: item.year ?? '', itemType: item.itemType ?? '', expert: 'beck' })}
              className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-live/50 px-3 text-sm font-medium text-live"
            >
              <MessageCircle className="size-4" aria-hidden="true" /> Ask Beck · find trade matches
            </button>
            <button
              type="button"
              onClick={() => askExperts({ item: item.title, category: item.category, micro: item.micro, brand: item.brand ?? '', model: item.model ?? '', year: item.year ?? '', itemType: item.itemType ?? '', expert: 'becka' })}
              className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-value/50 px-3 text-sm font-medium text-value"
            >
              <MessageCircle className="size-4" aria-hidden="true" /> Ask Becka · brand &amp; area value
            </button>
          </>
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

      {!mine && item.status === 'available' && !item.inDrop && <QueueStrip scope="item" targetId={item.id} />}
      {!mine && item.status === 'available' && item.inDrop && (
        <p className="rounded-lg bg-offer/10 p-3 text-center text-sm font-medium text-offer">Entered in a Drop — it trades there</p>
      )}
      {!mine && item.status === 'available' && !item.inDrop && (
        <button
          type="button"
          disabled={!canOffer || busy}
          onClick={() => onOffer?.(item)}
          className="min-h-12 rounded-lg bg-offer font-semibold text-offer-foreground transition-opacity disabled:opacity-50"
        >
          {busy ? 'Opening…' : canOffer ? 'Offer — see Beck & Becka’s read' : 'Put an item up to offer'}
        </button>
      )}
    </article>
  )
}

function fmtDay(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

/** Universal item specs (Make / Brand, Model, Year, Type, Condition) plus the category guideline badge and Best-By date. */
export function ItemSpecs({ item, showBrand = true }: { item: ItemTag; showBrand?: boolean }) {
  const category = getCategory(item.category)
  const rows: [string, string | null | undefined][] = [
    [category ? brandLabel(item.category) : 'Make / Brand', showBrand ? item.brand : null],
    ['Model', item.model],
    ['Year', item.year],
    ['Type', item.itemType],
    ['Swap dates', item.stayWindow],
  ]
  const shown = rows.filter(([, v]) => !!v)
  if (!shown.length && !item.guidelineConfirmed && !item.expiresOn && !item.placesLegalAccepted && !item.legalGuidelinesAccepted) return null
  const expired = isExpired(item.expiresOn)
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-surface p-3" aria-label="Item specs" data-testid="item-specs">
      <dl className="grid grid-cols-2 gap-x-3 gap-y-2">
        {shown.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
            <dd className="break-words text-sm font-medium leading-snug">{value}</dd>
          </div>
        ))}
        <div className="min-w-0">
          <dt className="text-xs uppercase tracking-wider text-muted-foreground">Condition</dt>
          <dd className="text-sm font-semibold text-value">{item.condition}</dd>
        </div>
      </dl>
      {item.swapDetails && <p className="break-words text-sm leading-relaxed text-soft" data-testid="places-house-rules">House rules: {item.swapDetails}</p>}
      {item.placesLegalAccepted && (
        <p className="flex items-start gap-1 text-xs font-medium text-live" data-testid="places-legal-badge">
          <BadgeCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span className="min-w-0 break-words">Trading Places · reciprocal swap only, legal confirmation on file</span>
        </p>
      )}
      {item.legalGuidelinesAccepted && (
        <p className="flex items-start gap-1 text-xs font-medium text-live" data-testid="legal-badge">
          <BadgeCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span className="min-w-0 break-words">Legal &amp; Trade Guidelines confirmed by the trader</span>
        </p>
      )}
      {item.guidelineConfirmed && (
        <p className="flex items-start gap-1 text-xs font-medium text-live" data-testid="guideline-badge" title={item.guidelineSummary ?? undefined}>
          <BadgeCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span className="min-w-0 break-words">Meets {category?.name} guidelines</span>
        </p>
      )}
      {item.expiresOn && (
        <p className={'text-xs font-medium ' + (expired ? 'text-destructive' : 'text-foreground')} data-testid="best-by">
          {expired ? 'Expired · Best-By ' : 'Best-By '}{fmtDay(item.expiresOn)}
        </p>
      )}
    </div>
  )
}

function TagRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="leading-relaxed">{value || <span className="text-muted-foreground">Not given by the owner</span>}</dd>
    </div>
  )
}


export function PieceFacts({ item, compact = false }: { item: ItemTag; compact?: boolean }) {
  const hist = item.tradeHistory ?? []
  const when = (at: number) => new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  return (
    <div className="min-w-0 rounded-lg border border-value/30 bg-value/5 p-3 text-sm" aria-label="Product Tag facts">
      <dl className="grid grid-cols-2 gap-x-3 gap-y-2">
        <Fact label="Brand" value={item.brand} />
        <Fact label="Size" value={item.size} />
        <Fact label="Condition" value={item.condition} />
        <Fact label="Trade history" value={hist.length ? hist.length + (hist.length === 1 ? ' trade' : ' trades') : 'Not traded yet'} />
        <div className="col-span-2 min-w-0">
          <Fact label="Fit notes" value={item.fitNotes} />
        </div>
      </dl>
      {hist.length > 0 && !compact && (
        <ul className="mt-2 flex flex-col gap-1 border-t border-border pt-2 text-xs text-muted-foreground">
          {hist.slice(-4).map((h, i) => (
            <li key={i} className="break-words">
              {when(h.at)} · {h.from} → {h.to}
              {h.dropTitle ? ' · ' + h.dropTitle : h.via === 'trade' ? ' · floor trade' : ''}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Fact({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="break-words font-medium leading-snug">{value || <span className="font-normal text-muted-foreground">Not given</span>}</dd>
    </div>
  )
}
