'use client'

import { useState } from 'react'
import { ArrowLeftRight, Banknote, Bitcoin, LineChart, ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/utils'

export const FUTURE_BLUEPRINT_ID = 'future-blueprint'

type Side = { label: string; items: string[] }
type BlueprintTab = {
  id: 'currencies' | 'crypto' | 'stocks'
  label: string
  icon: typeof Banknote
  examples: { offer: Side; receive: Side }[]
  tagline: string
}

const TABS: BlueprintTab[] = [
  {
    id: 'currencies',
    label: 'Currencies',
    icon: Banknote,
    examples: [
      { offer: { label: 'You offer', items: ['$20 Bill'] }, receive: { label: 'You receive', items: ['Two $10 Bills'] } },
      { offer: { label: 'You offer', items: ['USD'] }, receive: { label: 'You receive', items: ['EUR'] } },
    ],
    tagline: 'Zero friction. Exact value. Instant handoff.',
  },
  {
    id: 'crypto',
    label: 'Crypto & Bitcoin',
    icon: Bitcoin,
    examples: [
      { offer: { label: 'You offer', items: ['Bitcoin (BTC)'] }, receive: { label: 'You receive', items: ['Equity Share', 'or Digital Asset'] } },
    ],
    tagline: 'Cross-asset swaps in one tap once licensed.',
  },
  {
    id: 'stocks',
    label: 'Stocks',
    icon: LineChart,
    examples: [
      { offer: { label: 'You offer', items: ['Stock A'] }, receive: { label: 'You receive', items: ['Stock B'] } },
    ],
    tagline: 'Direct portfolio-to-portfolio swaps, built to feel like trading on the Floor.',
  },
]

export function BlueprintPill({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center rounded-full border border-value/60 bg-value/15 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-value', className)}>
      Blueprint · Coming with Licensed Partners
    </span>
  )
}

export function FutureBlueprint() {
  const [tab, setTab] = useState<BlueprintTab['id']>('currencies')
  const active = TABS.find((t) => t.id === tab) ?? TABS[0]
  const Icon = active.icon
  return (
    <section
      id={FUTURE_BLUEPRINT_ID}
      aria-labelledby="future-blueprint-title"
      data-testid="future-blueprint"
      className="mx-4 flex scroll-mt-20 flex-col gap-4 rounded-2xl border-2 border-value/50 bg-card p-4 text-foreground"
    >
      <div className="flex flex-col items-start gap-2">
        <h2 id="future-blueprint-title" className="text-xl font-bold leading-tight">What&apos;s Next on Evenzo</h2>
        <BlueprintPill />
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-balance text-lg font-semibold leading-snug text-value">
          Instant Asset Swaps — Simple as trading a $20 for two $10s.
        </h3>
        <p className="text-sm leading-relaxed text-soft">
          Evenzo&apos;s roadmap is limitless: we are blueprinting a future where swapping <strong className="text-foreground">Stocks</strong>,{' '}
          <strong className="text-foreground">Crypto (Bitcoin &amp; digital assets)</strong>, and <strong className="text-foreground">Currencies</strong> feels
          just as instant and effortless as trading items on the Floor today. Say what you have, pick what you want, and swap — as simple as asking for change for a twenty.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-3" data-testid="blueprint-mockup">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold">Blueprint concept mockup</p>
          <span data-testid="blueprint-example-label" className="inline-flex items-center rounded-full border border-offer/60 bg-offer/15 px-2.5 py-1 text-xs font-bold text-offer">
            Blueprint Example — Not Live Execution
          </span>
        </div>

        <div role="tablist" aria-label="Blueprint asset type" className="grid grid-cols-3 gap-1 rounded-xl border border-border bg-card p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={'blueprint-tab-' + t.id}
              aria-selected={tab === t.id}
              aria-controls="blueprint-panel"
              data-testid={'blueprint-tab-' + t.id}
              onClick={() => setTab(t.id)}
              className={cn('min-h-11 min-w-0 rounded-lg px-1 text-sm font-semibold leading-tight', tab === t.id ? 'bg-value text-[#0B1226]' : 'text-foreground/85')}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div id="blueprint-panel" role="tabpanel" aria-labelledby={'blueprint-tab-' + active.id} data-testid={'blueprint-panel-' + active.id} className="flex flex-col gap-3">
          {active.examples.map((ex, i) => (
            <div key={i} className="flex flex-col gap-2 rounded-xl border border-value/30 bg-card p-3" data-testid="blueprint-swap-card">
              <div className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-2">
                <SwapSide side={ex.offer} tone="offer" />
                <div className="flex flex-col items-center justify-center gap-1">
                  <span className="flex size-10 items-center justify-center rounded-full bg-value/15 text-value">
                    <ArrowLeftRight className="size-5" aria-hidden="true" />
                  </span>
                </div>
                <SwapSide side={ex.receive} tone="live" />
              </div>
              <p className="flex items-center justify-center gap-1.5 text-center text-xs font-semibold uppercase tracking-wide text-value">
                <Icon className="size-4" aria-hidden="true" /> Instant Swap Blueprint
              </p>
            </div>
          ))}
          <p className="text-center text-sm font-medium leading-relaxed text-soft" data-testid="blueprint-tagline">&ldquo;{active.tagline}&rdquo;</p>
          <p className="text-center text-xs leading-relaxed text-muted-foreground">Illustrative concept only — no real balances, prices, or trades are shown or executed.</p>
        </div>
      </div>

      <p className="flex gap-2 rounded-lg border border-live/30 bg-live/5 px-3 py-2 text-sm leading-relaxed text-foreground/90" data-testid="blueprint-compliance">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-live" aria-hidden="true" />
        <span>
          Live Stock, Crypto, and Currency swaps will launch only through licensed SEC/FINRA broker-dealers and NY BitLicense / FinCEN-compliant partners.
          Today on Evenzo, trade physical items and legal digital creations with zero cash and zero middlemen.
        </span>
      </p>
    </section>
  )
}

function SwapSide({ side, tone }: { side: Side; tone: 'offer' | 'live' }) {
  return (
    <div className={cn('flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg border px-2 py-3 text-center', tone === 'offer' ? 'border-offer/40 bg-offer/10' : 'border-live/40 bg-live/10')}>
      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{side.label}</span>
      {side.items.map((it) => (
        <span key={it} className={cn('break-words text-sm font-bold leading-tight', tone === 'offer' ? 'text-offer' : 'text-live')}>{it}</span>
      ))}
    </div>
  )
}

export function FutureBlueprintFloorCard({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="px-4">
      <button
        type="button"
        onClick={onOpen}
        data-testid="floor-blueprint-card"
        className="flex min-h-14 w-full flex-col items-start gap-2 rounded-xl border-2 border-value/60 bg-value/10 px-4 py-3 text-left"
      >
        <BlueprintPill />
        <span className="text-sm font-bold leading-snug text-foreground">
          What&apos;s Next on Evenzo: Instant Stock, Crypto &amp; Currency Swaps Blueprint <span className="text-value">→</span>
        </span>
      </button>
    </div>
  )
}
