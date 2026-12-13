'use client'

import { FoundingBadge } from './founding-badge'
import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import { ArrowLeftRight, ChevronLeft, LayoutGrid, MessageCircle, Plus, Radio, Search } from 'lucide-react'
import type { CategoryId, MicroId } from '@/lib/catalog'
import { getNeighborhood } from '@/lib/catalog'
import { send, useFloor } from '@/lib/floor-client'
import type { ItemTag } from '@/lib/types'
import { cn } from '@/lib/utils'
import { AskView } from './ask-view'
import { AskProvider, type AskSeed } from './ask-context'
import { CategoryMenu } from './category-menu'
import { FloorView } from './floor-view'
import { JoinSheet } from './join-sheet'
import { VerifySheet } from './verify-sheet'
import { OffersView } from './offers-view'
import { PlusView } from './plus-view'
import { SearchView, type Filter } from './search-view'
import { LiveDot } from './bits'
import { WantedView } from './wanted-view'
import { TossView } from './toss-view'
import { ClearOutView } from './clearout-view'
import { DropsView } from './drops-view'
import { TradeSheet, UpForTrade } from './up-for-trade'
import { Avatar, AvatarAccessProvider } from './avatar'
import { TraderItemsProvider } from './trader-items-dropdown'
import { ProfileView } from './profile-view'
import { LivePulseView } from './live-pulse-view'
import { DeepLinks } from './deep-links'
import { LegalHubProvider } from './legal-hub'
import { OnboardingView, ONBOARDING_DISMISSED_KEY, type OnboardingMode } from './onboarding-view'

type Tab = 'pulse' | 'floor' | 'search' | 'plus' | 'offers' | 'ask' | 'wanted' | 'toss' | 'clearout' | 'drops' | 'profile'
/** Screens opened from the Floor (or the header): each gets a one-tap way back to the Floor and keeps the Floor tab lit. */
const SUB_SCREENS: Partial<Record<Tab, string>> = {
  pulse: 'Live Pulse & Suggestions',
  drops: 'Drops & Sample-Sale Trades',
  toss: 'Before You Toss It',
  clearout: 'Clear-Out Mode',
  wanted: 'The Wanted Board',
  profile: 'Your Profile',
}

export function AppShell() {
  const { data: floor, error, mutate } = useFloor()
  const [tab, setTab] = useState<Tab>('floor')
  const [menuOpen, setMenuOpen] = useState(false)
  const [joinOpen, setJoinOpen] = useState(false)
  const [verifyOpen, setVerifyOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>({ category: null, micro: null })
  const [askSeed, setAskSeed] = useState<AskSeed | null>(null)
  const [askNonce, setAskNonce] = useState(0)
  const [pulseTab, setPulseTab] = useState<'feed' | 'suggestions'>('feed')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [tradeTarget, setTradeTarget] = useState<ItemTag | null>(null)
  const [onb, setOnb] = useState<{ open: boolean; mode: OnboardingMode }>({ open: false, mode: 'welcome' })
  const [dismissed, setDismissed] = useState<boolean | null>(null)
  const [toast, setToast] = useState<{ text: string; tone: 'live' | 'error' } | null>(null)

  useEffect(() => {
    try {
      setDismissed(localStorage.getItem(ONBOARDING_DISMISSED_KEY) === '1')
    } catch {
      setDismissed(false)
    }
  }, [])
  const dismissOnboarding = useCallback(() => {
    try {
      localStorage.setItem(ONBOARDING_DISMISSED_KEY, '1')
    } catch {}
    setDismissed(true)
    setOnb((o) => ({ ...o, open: false }))
  }, [])
  const openOnboarding = useCallback((mode: OnboardingMode = 'welcome') => setOnb({ open: true, mode }), [])

  const refresh = useCallback(() => void mutate(), [mutate])
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const closeJoin = useCallback(() => setJoinOpen(false), [])

  const me = floor?.me ?? null
  const myLinkDrops = floor?.drops.filter((d) => d.myLink && (d.phase === 'handoff' || !d.myLink.accepted)).length ?? 0
  const myTurnCount = floor?.offers.filter((o) => o.status === 'open' && o.myTurn).length ?? 0

  function go(next: Tab) {
    if ((next === 'plus' || next === 'offers' || next === 'toss' || next === 'profile') && !me) {
      openOnboarding('welcome')
      return
    }
    setTab(next)
    window.scrollTo({ top: 0 })
  }

  const askExperts = useCallback((seed: AskSeed) => {
    setAskSeed(seed)
    setAskNonce((n) => n + 1)
    setTab('ask')
    window.scrollTo({ top: 0 })
  }, [])
  const openPulse = useCallback((which: 'feed' | 'suggestions' = 'feed') => {
    setPulseTab(which)
    setTab('pulse')
    window.scrollTo({ top: 0 })
  }, [])
  const openBlueprint = useCallback(() => {
    setTab('ask')
    // The Ask view mounts after this render; retry briefly until the blueprint card exists, then scroll to it.
    let tries = 0
    const scroll = () => {
      const el = document.getElementById('future-blueprint')
      if (el) return el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      if (++tries < 40) window.setTimeout(scroll, 50)
    }
    window.setTimeout(scroll, 50)
  }, [])
  const openSearch = useCallback((category: CategoryId | null, micro: MicroId | null) => {
    setFilter({ category, micro })
    setQuery('')
    setTab('search')
    window.scrollTo({ top: 0 })
  }, [])

  // Every offer goes through the Trade sheet: pick your item, read Beck & Becka's value match, add a message, send.
  function offer(item: ItemTag, _wantId?: string) {
    if (!me) return openOnboarding('welcome')
    if (!me.tagVerified) return setVerifyOpen(true)
    setTradeTarget(item)
  }
  const closeTrade = useCallback(() => setTradeTarget(null), [])
  function sent(text: string) {
    setTradeTarget(null)
    setToast({ text, tone: 'live' })
    void mutate()
    setTimeout(() => setToast(null), 4000)
  }

  async function leave() {
    await send('/api/session', 'DELETE').catch(() => null)
    setTab('floor')
    refresh()
  }

  return (
    <LegalHubProvider>
    <AskProvider value={askExperts}>
    <AvatarAccessProvider value={!!me}>
    <TraderItemsProvider floor={floor} onMessage={offer}>
    <DeepLinks floor={floor} openSearch={openSearch} />
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col overflow-x-hidden pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-background/95 px-4 py-2 pt-[max(0.5rem,env(safe-area-inset-top))] backdrop-blur">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open categories menu"
          className="flex size-11 items-center justify-center rounded-lg border border-border"
        >
          <LayoutGrid className="size-5" aria-hidden="true" />
        </button>
        <div className="flex flex-1 items-center gap-2">
          <Image src="/evenzo-logo-192.png" alt="" width={32} height={32} className="rounded-md" priority />
          <h1 className="text-lg font-bold tracking-tight">Evenzo</h1>
        </div>
        {me ? (
          <button type="button" onClick={() => go('profile')} className="flex min-h-11 items-center gap-2 rounded-lg px-1 text-sm" aria-label={`Open your profile — signed in as ${me.name}`} aria-current={tab === 'profile' ? 'page' : undefined}>
            <Avatar trader={me} size={32} />
            <span className="max-w-24 truncate">{me.name}</span>
          </button>
        ) : (
          <button type="button" onClick={() => openOnboarding('welcome')} className="min-h-11 whitespace-nowrap rounded-lg border border-live/60 bg-live/10 px-3 text-sm font-semibold text-live">
            Tour / Sign In
          </button>
        )}
      </header>

      {me && (
        <p className="px-4 pt-3 text-xs text-muted-foreground">
          <FoundingBadge num={me.foundingNumber} className="mr-1.5" />Trading in {getNeighborhood(me.neighborhood)?.name} · tag <span className="font-mono">{me.tag}</span>{' '}
          {me.tagVerified ? (
            <span className="text-live">· verified</span>
          ) : (
            <button type="button" onClick={() => setVerifyOpen(true)} className="font-semibold text-offer underline">
              · verify to trade
            </button>
          )}
        </p>
      )}
      {floor && !me && (
        <section className="mx-4 mt-4 flex items-center gap-4 rounded-2xl border border-live/30 bg-gradient-to-br from-live/10 via-transparent to-offer/10 p-4">
          <Image src="/evenzo-logo-192.png" alt="Evenzo" width={72} height={72} className="rounded-2xl" />
          <div className="flex flex-1 flex-col gap-2">
            <p className="text-sm leading-snug">Trade — never sell. Browse the live floor, or get your Digital Tag and trade in minutes.</p>
            <button type="button" onClick={() => openOnboarding('signup')} className="min-h-11 rounded-lg bg-live px-4 text-sm font-semibold text-live-foreground">
              Get my Tag
            </button>
          </div>
        </section>
      )}

      <main className="flex-1 pb-24">
        {SUB_SCREENS[tab] && (
          <div data-testid="sub-screen-bar" className="flex min-w-0 items-center gap-3 px-4 pt-3">
            <button type="button" data-testid="back-to-floor" onClick={() => go('floor')} className="flex min-h-11 shrink-0 items-center gap-1 rounded-lg border border-border px-3 text-sm font-semibold">
              <ChevronLeft className="size-4" aria-hidden="true" /> Floor
            </button>
            <p className="min-w-0 truncate text-sm font-semibold text-muted-foreground" aria-current="page">{SUB_SCREENS[tab]}</p>
          </div>
        )}
        {error && !floor && (
          <p role="alert" className="m-4 rounded-lg bg-destructive/10 p-4 text-sm text-destructive">
            The floor is unreachable right now. Retrying…
          </p>
        )}
        {!floor && !error && <p className="p-8 text-center text-sm text-muted-foreground">Opening the floor…</p>}
        {floor && tab === 'floor' && (
          <>
            <div className="flex flex-col gap-2 px-4 pt-4">
              <UpForTrade floor={floor} onMessage={offer} />
              {myLinkDrops > 0 && (
                <button type="button" onClick={() => go('drops')} className="min-h-12 rounded-xl border border-live/60 bg-live/10 px-4 text-left text-sm font-semibold text-live">
                  Your link in the chain is waiting — Becka walks you through it →
                </button>
              )}
              <button type="button" onClick={() => go('drops')} className="flex min-h-16 items-center justify-between gap-3 rounded-xl bg-offer px-4 text-left font-semibold text-offer-foreground">
                <span className="flex flex-col"><span>Drops &amp; Sample-Sale Trades</span><span className="text-xs font-medium">No line, no cash — enter with a piece</span></span>
                <span className="font-mono text-xs">{floor.drops.filter((d) => d.status !== 'closed').length} live</span>
              </button>
              <button type="button" onClick={() => go('toss')} className="flex min-h-14 items-center justify-between rounded-xl bg-value px-4 text-left font-semibold text-value-foreground">
                <span>Before you toss it</span>
                <span className="text-xs font-medium">One photo · Beck&apos;s read →</span>
              </button>
              {floor.myWants.some((w) => w.matches.some((m) => !m.offered)) && (
                <button type="button" onClick={() => go('wanted')} className="min-h-12 rounded-xl border border-live/50 bg-live/10 px-4 text-left text-sm font-semibold text-live">
                  Beck found a match for your want — first read, one-tap offer →
                </button>
              )}
              <button type="button" onClick={() => go('clearout')} className="flex min-h-12 items-center justify-between rounded-xl border border-border bg-card px-4 text-sm font-semibold">
                <span>Clear-Out Mode · the whole room</span>
                <span className="font-mono text-xs text-value">{floor.clearouts.filter((c) => c.status === 'open').length} open</span>
              </button>
              <button type="button" onClick={() => go('wanted')} className="flex min-h-12 items-center justify-between rounded-xl border border-border bg-card px-4 text-sm font-semibold">
                <span>The Wanted Board</span>
                <span className="font-mono text-xs text-value">{floor.wants.length} wanted</span>
              </button>
            </div>
            <FloorView floor={floor} onOpenPulse={() => openPulse('feed')} onOpenCounts={() => go('ask')} onOpenBlueprint={openBlueprint} onOpenPlaces={() => openSearch('trading-places', null)} onOffer={offer} canOffer={floor.myItems.some((i) => i.status === 'available')} busyId={busyId} />
          </>
        )}
        {floor && tab === 'search' && (
          <SearchView floor={floor} query={query} setQuery={setQuery} filter={filter} setFilter={setFilter} onOffer={offer} busyId={busyId} />
        )}
        {floor && tab === 'plus' && (
          <>
            <div className="px-4 pt-4">
              <button type="button" onClick={() => go('toss')} className="flex min-h-12 w-full items-center justify-between rounded-xl border border-value/50 bg-value/10 px-4 text-sm font-semibold text-value">
                <span>Before you toss it</span>
                <span className="text-xs font-medium">Check it before it goes →</span>
              </button>
            </div>
            <PlusView floor={floor} onPosted={refresh} onNeedVerify={() => setVerifyOpen(true)} />
          </>
        )}
        {floor && tab === 'offers' && <OffersView floor={floor} onChange={refresh} onMessage={offer} />}
        {tab === 'ask' && (
          <AskView key={askNonce} floor={floor} seed={askSeed} onSeedUsed={() => setAskSeed(null)} onOffer={offer} busyId={busyId} onOpenSearch={openSearch} onOpenPlaces={() => openSearch('trading-places', null)} onOpenDrops={() => go('drops')} onOpenPulse={() => openPulse('feed')} />
        )}
        {tab === 'pulse' && <LivePulseView key={pulseTab} me={me} initialTab={pulseTab} onNeedJoin={() => openOnboarding('welcome')} />}
        {floor && tab === 'clearout' && (
          <ClearOutView floor={floor} onChange={refresh} onOffer={offer} onNeedJoin={() => openOnboarding('welcome')} onNeedVerify={() => setVerifyOpen(true)} busyId={busyId} />
        )}
        {floor && tab === 'drops' && <DropsView floor={floor} onChange={refresh} onNeedJoin={() => openOnboarding('welcome')} onNeedVerify={() => setVerifyOpen(true)} />}
        {floor && tab === 'profile' && <ProfileView floor={floor} onChange={refresh} onNeedVerify={() => setVerifyOpen(true)} onLeave={leave} onReplayTour={() => openOnboarding('welcome')} />}
        {floor && tab === 'toss' && <TossView floor={floor} onPosted={refresh} onNeedVerify={() => setVerifyOpen(true)} />}
        {floor && tab === 'wanted' && (
          <WantedView floor={floor} onChange={refresh} onOffer={offer} onNeedJoin={() => openOnboarding('welcome')} onNeedVerify={() => setVerifyOpen(true)} busyId={busyId} />
        )}
      </main>

      {toast && (
        <div
          role="status"
          className={cn(
            'fixed inset-x-4 bottom-24 z-40 mx-auto max-w-md rounded-lg px-4 py-3 text-sm shadow-lg',
            toast.tone === 'live' ? 'bg-live text-live-foreground' : 'bg-destructive text-primary-foreground',
          )}
        >
          {toast.text}
        </div>
      )}

      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          <NavItem label="Floor" icon={Radio} active={tab === 'floor' || (!!SUB_SCREENS[tab] && tab !== 'profile')} onClick={() => go('floor')} />
          <NavItem label="Search" icon={Search} active={tab === 'search'} onClick={() => go('search')} />
          <li className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => go('plus')}
              aria-label="Put an item up"
              aria-current={tab === 'plus' ? 'page' : undefined}
              className="flex size-12 items-center justify-center rounded-full bg-offer text-offer-foreground shadow-lg"
            >
              <Plus className="size-6" aria-hidden="true" />
            </button>
          </li>
          <NavItem label="Offers" icon={ArrowLeftRight} active={tab === 'offers'} onClick={() => go('offers')} badge={myTurnCount} />
          <NavItem label="Ask" icon={MessageCircle} active={tab === 'ask'} onClick={() => go('ask')} />
        </ul>
      </nav>

      <CategoryMenu
        open={menuOpen}
        onClose={closeMenu}
        floor={floor}
        onDrops={() => { setMenuOpen(false); setTab('drops'); window.scrollTo({ top: 0 }) }}
        onPick={(category: CategoryId | null, micro: MicroId | null) => {
          setFilter({ category, micro })
          setQuery('')
          setMenuOpen(false)
          setTab('search')
          window.scrollTo({ top: 0 })
        }}
      />
      {floor && <TradeSheet floor={floor} target={tradeTarget} onClose={closeTrade} onSent={sent} />}
      <JoinSheet open={joinOpen} onClose={closeJoin} onJoined={() => { refresh(); setVerifyOpen(true) }} />
      <VerifySheet open={verifyOpen} onClose={() => setVerifyOpen(false)} me={me} onVerified={refresh} />
    </div>
    {((floor && !me && dismissed === false) || onb.open) && (
        <OnboardingView
          key={onb.open ? 'open-' + onb.mode : 'auto'}
          initialMode={onb.open ? onb.mode : 'welcome'}
          signedIn={!!me}
          onClose={dismissOnboarding}
          onAuthed={(isNew) => {
            setOnb((o) => ({ ...o, open: false }))
            refresh()
            if (isNew) setVerifyOpen(true)
            else {
              setTab('profile')
              setToast({ text: 'Welcome back — your Evenzo account is restored.', tone: 'live' })
              setTimeout(() => setToast(null), 4000)
            }
          }}
        />
      )}
    </TraderItemsProvider>
    </AvatarAccessProvider>
    </AskProvider>
    </LegalHubProvider>
  )
}

function NavItem({
  label,
  icon: Icon,
  active,
  onClick,
  badge,
}: {
  label: string
  icon: typeof Radio
  active: boolean
  onClick: () => void
  badge?: number
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        aria-current={active ? 'page' : undefined}
        className={cn('relative flex min-h-16 w-full flex-col items-center justify-center gap-1 text-xs', active ? 'text-live' : 'text-muted-foreground')}
      >
        <Icon className="size-5" aria-hidden="true" />
        {label}
        {!!badge && (
          <span className="absolute right-3 top-2 flex min-w-5 items-center justify-center rounded-full bg-offer px-1 font-mono text-xs text-offer-foreground">
            {badge}
            <span className="sr-only"> waiting on you</span>
          </span>
        )}
      </button>
    </li>
  )
}
