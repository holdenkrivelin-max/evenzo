'use client'

import { FoundingBadge } from './founding-badge'
import { useState } from 'react'
import useSWR from 'swr'
import { ArrowUp, ChevronRight, RefreshCw, ShieldCheck, Zap } from 'lucide-react'
import { timeAgo } from '@/lib/floor-client'
import {
  SUGGESTION_STATUSES,
  SUGGESTION_TYPES,
  type PulseEvent,
  type PulsePayload,
  type SuggestionStatus,
  type SuggestionType,
  type SuggestionView,
  type SuggestionsPayload,
} from '@/lib/pulse'
import type { TraderSummary } from '@/lib/types'
import { cn } from '@/lib/utils'
import { LiveDot } from './bits'
import { ShareButton } from './share'

async function getJson<T>(url: string) {
  const res = await fetch(url, { cache: 'no-store' })
  if (!res.ok) throw new Error('Live Pulse is unreachable right now')
  return (await res.json()) as T
}
const REFRESH_MS = 15_000
export function usePulse() {
  return useSWR<PulsePayload>('/api/pulse', getJson, { refreshInterval: REFRESH_MS, revalidateOnFocus: true })
}
function useSuggestions() {
  return useSWR<SuggestionsPayload>('/api/suggestions', getJson, { refreshInterval: REFRESH_MS, revalidateOnFocus: true })
}
async function post<T>(url: string, body: unknown, method = 'POST') {
  const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error((data as { error?: string }).error ?? 'Something went wrong')
  return data as T
}

/** Compact strip on the Live Floor: the latest real activity line and one tap into the hub. */
export function LivePulseStrip({ onOpen }: { onOpen: () => void }) {
  const { data } = usePulse()
  const latest = data?.events[0]
  return (
    <section aria-label="Evenzo Live Pulse" data-testid="pulse-strip" className="mx-4 flex min-w-0 flex-col gap-2 rounded-xl border border-live/40 bg-live/5 p-3">
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-live"><LiveDot /> Evenzo Live Pulse</p>
      {latest ? (
        <p data-testid="pulse-strip-line" className="text-pretty break-words text-sm leading-snug">
          {latest.line} <span className="text-xs text-muted-foreground">· {timeAgo(latest.at, data?.serverTime)}</span>
        </p>
      ) : (
        <p data-testid="pulse-strip-empty" className="text-sm leading-snug text-foreground/90">Live Pulse is watching the floor. The first real trade or listing shows up here the moment it happens.</p>
      )}
      <button type="button" onClick={onOpen} data-testid="pulse-open" className="flex min-h-11 w-full items-center justify-between gap-2 rounded-lg bg-live px-3 text-left text-sm font-semibold text-live-foreground">
        <span>Open Live Pulse &amp; Suggestions</span>
        <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
      </button>
    </section>
  )
}

/** Entry card for Ask / Trade Read. */
export function LivePulseAskCard({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="px-4">
      <button type="button" onClick={onOpen} data-testid="pulse-ask-card" className="flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border-2 border-live/50 bg-live/10 px-4 py-3 text-left">
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-live"><Zap className="size-3.5" aria-hidden="true" /> Evenzo Live Pulse</span>
          <span className="text-sm font-semibold leading-snug text-foreground">Watch trades live, and tell us what to build next.</span>
        </span>
        <ChevronRight className="size-5 shrink-0 text-live" aria-hidden="true" />
      </button>
    </div>
  )
}

type HubTab = 'feed' | 'suggestions'
type FeedFilter = 'all' | 'trades' | 'listings' | 'area'

export function LivePulseView({ me, initialTab = 'feed', onNeedJoin }: { me: TraderSummary | null; initialTab?: HubTab; onNeedJoin: () => void }) {
  const [tab, setTab] = useState<HubTab>(initialTab)
  return (
    <div className="flex flex-col gap-4 py-4" data-testid="pulse-hub">
      <div className="flex flex-col gap-1 px-4">
        <h2 className="text-lg font-semibold">Evenzo Live Pulse</h2>
        <p className="text-sm text-soft">Everything moving on Evenzo, as it happens — plus what traders want built next.</p>
      </div>
      <div role="tablist" aria-label="Live Pulse sections" className="mx-4 grid grid-cols-2 gap-1 rounded-xl border border-border bg-card p-1">
        {([['feed', 'Live Feed'], ['suggestions', 'Suggestions & Same-Day Updates']] as const).map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} data-testid={'pulse-tab-' + id} onClick={() => setTab(id)} className={cn('min-h-11 rounded-lg px-2 text-sm font-semibold leading-tight', tab === id ? 'bg-live text-live-foreground' : 'text-foreground/85')}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'feed' ? <FeedSection me={me} /> : <SuggestionsSection me={me} onNeedJoin={onNeedJoin} />}
    </div>
  )
}

function FeedSection({ me }: { me: TraderSummary | null }) {
  const { data, error, mutate, isValidating } = usePulse()
  const [filter, setFilter] = useState<FeedFilter>('all')
  const viewer = data?.viewer ?? null
  const all = data?.events ?? []
  const shown = all.filter((e) => {
    if (filter === 'trades') return e.kind === 'trade'
    if (filter === 'listings') return e.kind === 'listing'
    if (filter === 'area') return !!viewer && e.boroughIds.includes(viewer.boroughId)
    return true
  })
  const pills: [FeedFilter, string][] = [
    ['all', 'All Live'],
    ['trades', 'Completed Trades'],
    ['listings', 'New Listings'],
    ['area', 'My Area' + (viewer ? ' · ' + viewer.boroughName : '')],
  ]
  return (
    <section className="flex flex-col gap-3" aria-label="Live feed">
      <div className="flex items-center justify-between gap-2 px-4">
        <p className="flex items-center gap-2 text-sm font-medium"><LiveDot /> Live · refreshes every 15 seconds</p>
        <button type="button" onClick={() => void mutate()} data-testid="pulse-refresh" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border px-3 text-sm font-semibold">
          <RefreshCw className={cn('size-4', isValidating && 'animate-spin')} aria-hidden="true" /> Refresh
        </button>
      </div>
      <div role="group" aria-label="Your feed" className="flex flex-wrap gap-2 px-4">
        {pills.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={filter === id} data-testid={'pulse-filter-' + id} onClick={() => setFilter(id)} className={cn('min-h-11 rounded-full border px-4 text-sm font-semibold', filter === id ? 'border-live bg-live text-live-foreground' : 'border-border bg-card text-foreground/90')}>
            {label}
          </button>
        ))}
      </div>
      {error && !data && <p role="alert" className="mx-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">Live Pulse is unreachable right now. Retrying…</p>}
      {data && filter === 'area' && !viewer ? (
        <EmptyNote testid="pulse-empty-area">My Area shows what is trading in your own neighborhood. Sign in to see your feed.</EmptyNote>
      ) : data && shown.length === 0 ? (
        <EmptyNote testid="pulse-empty">
          {all.length === 0
            ? 'Live Pulse is watching the floor. Nothing has happened yet — the first real trade, listing or new trader shows up here the moment it happens.'
            : filter === 'area'
              ? 'Nothing has happened in ' + viewer?.boroughName + ' yet.'
              : filter === 'trades'
                ? 'No trade has been completed yet. Completed trades appear here the moment both traders confirm.'
                : 'No new listings yet.'}
        </EmptyNote>
      ) : (
        <ol className="flex flex-col" aria-live="polite" data-testid="pulse-list">
          {shown.map((e) => <PulseRow key={e.id} e={e} now={data?.serverTime} mine={!!me && (e.actor.id === me.id || e.counterpart?.id === me.id)} />)}
        </ol>
      )}
    </section>
  )
}

function EmptyNote({ children, testid }: { children: React.ReactNode; testid: string }) {
  return <p data-testid={testid} className="mx-4 rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm leading-relaxed text-muted-foreground">{children}</p>
}

function PulseRow({ e, now, mine }: { e: PulseEvent; now?: number; mine: boolean }) {
  const dot = e.kind === 'trade' ? 'bg-live' : e.kind === 'listing' ? 'bg-value' : e.kind === 'post' ? 'bg-offer' : 'bg-foreground/60'
  return (
    <li data-testid="pulse-row" data-kind={e.kind} className="flex gap-3 border-b border-border px-4 py-3 last:border-b-0">
      <span className={cn('mt-2 size-2 shrink-0 rounded-full', dot)} aria-hidden="true" />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-pretty break-words text-sm leading-relaxed">
          <span className="font-semibold">{e.actor.name}</span>{e.actor.foundingNumber ? <> <FoundingBadge num={e.actor.foundingNumber} /></> : null}
          {mine && e.actor.id && <span className="text-live"> (you)</span>}
          {e.kind === 'trade' && (
            <>
              <span className="text-muted-foreground"> just traded </span><span className="text-live">{e.itemA}</span>
              <span className="text-muted-foreground"> ⇄ </span><span className="text-live">{e.itemB}</span>
              <span className="text-muted-foreground"> with </span><span className="font-semibold">{e.counterpart?.name}</span>{e.counterpart?.foundingNumber ? <> <FoundingBadge num={e.counterpart.foundingNumber} /></> : null}
              <span className="text-muted-foreground"> in {e.areaName}</span>
            </>
          )}
          {e.kind === 'listing' && (<><span className="text-muted-foreground"> just listed </span><span>{e.itemA}</span><span className="text-muted-foreground"> in {e.categoryName}</span></>)}
          {e.kind === 'post' && (<><span className="text-muted-foreground"> just posted {e.postLabel}: </span><span>{e.itemA}</span></>)}
          {e.kind === 'joined' && <span className="text-muted-foreground"> joined Evenzo in {e.areaName}</span>}
        </p>
        {e.safe && (
          <p data-testid="pulse-safe" className="inline-flex items-start gap-1.5 text-xs font-semibold text-live">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" /> <span className="min-w-0 break-words">Verified Safe Trade Spot{e.spotName ? ' · ' + e.spotName : ''}</span>
          </p>
        )}
        <p className="text-xs text-muted-foreground">{e.atLabel} · {timeAgo(e.at, now)}</p>
        {e.kind === 'trade' && <ShareButton kind="stamp" id={e.id} name={e.itemA + ' ⇄ ' + e.itemB} label="Share Trade Stamp" testid="share-stamp" className="self-start" />}
        {e.kind === 'listing' && e.id.startsWith('item-') && <ShareButton kind="listing" id={e.id.slice(5)} name={e.itemA ?? 'a listing'} by={e.actor.name} label="Share Listing" testid="share-listing" className="self-start" />}
      </div>
    </li>
  )
}

function SuggestionsSection({ me, onNeedJoin }: { me: TraderSummary | null; onNeedJoin: () => void }) {
  const { data, error, mutate } = useSuggestions()
  const [status, setStatus] = useState<'all' | SuggestionStatus>('all')
  const [sort, setSort] = useState<'votes' | 'newest'>('votes')
  const list = (data?.suggestions ?? []).filter((s) => status === 'all' || s.status === status)
  list.sort((a, b) => (sort === 'votes' ? b.votes - a.votes || b.createdAt - a.createdAt : b.createdAt - a.createdAt))
  const [err, setErr] = useState<string | null>(null)
  async function vote(s: SuggestionView) {
    setErr(null)
    try {
      await post('/api/suggestions/vote', { id: s.id })
      await mutate()
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Something went wrong')
    }
  }
  const pills: ['all' | SuggestionStatus, string][] = [['all', 'All'], ...SUGGESTION_STATUSES.map((x) => [x.id, x.label] as [SuggestionStatus, string])]
  return (
    <section className="flex flex-col gap-3" aria-label="Suggestions and same-day updates">
      <p className="px-4 text-sm leading-relaxed text-soft">Tell us what you want to see. Every request gets looked at, and we aim to tackle and ship them the same day.</p>
      <SuggestionForm me={me} onNeedJoin={onNeedJoin} onSent={() => void mutate()} />
      <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2 px-4">
        {pills.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={status === id} data-testid={'sug-filter-' + id} onClick={() => setStatus(id)} className={cn('min-h-11 rounded-full border px-4 text-sm font-semibold', status === id ? 'border-value bg-value text-value-foreground' : 'border-border bg-card text-foreground/90')}>
            {label}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2 px-4">
        <span className="text-sm text-muted-foreground">Sort</span>
        {(['votes', 'newest'] as const).map((id) => (
          <button key={id} type="button" aria-pressed={sort === id} data-testid={'sug-sort-' + id} onClick={() => setSort(id)} className={cn('min-h-11 rounded-lg border px-3 text-sm font-semibold', sort === id ? 'border-live text-live' : 'border-border text-foreground/85')}>
            {id === 'votes' ? 'Most votes' : 'Newest'}
          </button>
        ))}
      </div>
      {err && <p role="alert" className="mx-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{err}</p>}
      {error && !data && <p role="alert" className="mx-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">Suggestions are unreachable right now. Retrying…</p>}
      {data && list.length === 0 ? (
        <EmptyNote testid="sug-empty">
          {data.suggestions.length === 0 ? 'No suggestions yet. Be the first trader to tell us what you want to see next.' : 'No suggestions with that status yet.'}
        </EmptyNote>
      ) : (
        <ul className="flex flex-col gap-2 px-4" data-testid="sug-list">
          {list.map((s) => (
            <li key={s.id} data-testid="sug-item" className="flex min-w-0 gap-3 rounded-xl border border-border bg-card p-3">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span data-testid="sug-status" className={cn('rounded-full px-2.5 py-1 text-xs font-bold', s.status === 'shipped' ? 'bg-live text-live-foreground' : s.status === 'building_today' ? 'bg-offer text-offer-foreground' : 'bg-value text-value-foreground')}>{s.statusLabel}</span>
                  <span className="rounded-full border border-border px-2.5 py-1 text-xs font-semibold text-foreground/90">{s.typeLabel}</span>
                </div>
                <p className="break-words text-sm font-semibold leading-snug">{s.title}</p>
                <p className="break-words text-sm leading-relaxed text-foreground/90">{s.details}</p>
                <p className="text-xs text-muted-foreground">{s.authorName}{s.authorAreaName ? ' · ' + s.authorAreaName : ''} · {s.createdLabel}</p>
              </div>
              <button
                type="button"
                data-testid="sug-vote"
                aria-pressed={s.votedByMe}
                aria-label={(s.votedByMe ? 'Remove your upvote from ' : 'Upvote ') + s.title}
                onClick={() => (me ? void vote(s) : onNeedJoin())}
                className={cn('flex min-h-11 min-w-12 shrink-0 flex-col items-center justify-center self-start rounded-lg border px-2 font-mono text-sm font-semibold', s.votedByMe ? 'border-live bg-live text-live-foreground' : 'border-border text-foreground')}
              >
                <ArrowUp className="size-4" aria-hidden="true" />
                <span data-testid="sug-count">{s.votes}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function SuggestionForm({ me, onNeedJoin, onSent }: { me: TraderSummary | null; onNeedJoin: () => void; onSent: () => void }) {
  const [title, setTitle] = useState('')
  const [type, setType] = useState<SuggestionType>('app_feature')
  const [details, setDetails] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  if (!me) {
    return (
      <div className="mx-4 flex flex-col gap-2 rounded-xl border border-border bg-card p-3">
        <p className="text-sm">Sign in to send a suggestion and upvote the ones you want built.</p>
        <button type="button" onClick={onNeedJoin} className="min-h-11 rounded-lg bg-live px-4 text-sm font-semibold text-live-foreground">Get my Tag / Sign In</button>
      </div>
    )
  }
  const ready = title.trim().length >= 5 && details.trim().length >= 10
  async function submit(ev: React.FormEvent) {
    ev.preventDefault()
    setBusy(true)
    setMsg(null)
    try {
      await post('/api/suggestions', { title, type, details })
      setTitle('')
      setDetails('')
      setMsg({ ok: true, text: 'Sent — it is on the board as Submitted Today.' })
      onSent()
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : 'Something went wrong' })
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={submit} data-testid="sug-form" className="mx-4 flex min-w-0 flex-col gap-3 rounded-xl border border-live/40 bg-card p-3">
      <h3 className="text-base font-semibold">What do you want to see next?</h3>
      <label className="flex flex-col gap-1 text-sm font-medium">
        Short title (at least 5 characters)
        <input name="sug-title" value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} className="min-h-11 w-full rounded-lg border border-border bg-background px-3 text-base" />
      </label>
      <div role="group" aria-label="Type" className="flex flex-wrap gap-2">
        {SUGGESTION_TYPES.map((t) => (
          <button key={t.id} type="button" aria-pressed={type === t.id} data-testid={'sug-type-' + t.id} onClick={() => setType(t.id)} className={cn('min-h-11 rounded-full border px-3 text-sm font-semibold', type === t.id ? 'border-offer bg-offer text-offer-foreground' : 'border-border text-foreground/90')}>
            {t.label}
          </button>
        ))}
      </div>
      <label className="flex flex-col gap-1 text-sm font-medium">
        Details (at least 10 characters)
        <textarea name="sug-details" value={details} maxLength={500} rows={3} onChange={(e) => setDetails(e.target.value)} className="min-h-24 w-full rounded-lg border border-border bg-background px-3 py-2 text-base" />
      </label>
      {msg && <p role={msg.ok ? 'status' : 'alert'} data-testid="sug-msg" className={cn('rounded-lg p-3 text-sm', msg.ok ? 'bg-live/15 text-live' : 'bg-destructive/10 text-destructive')}>{msg.text}</p>}
      <button type="submit" disabled={!ready || busy} data-testid="sug-submit" className="min-h-11 rounded-lg bg-offer px-4 text-sm font-semibold text-offer-foreground disabled:opacity-50">
        {busy ? 'Sending…' : 'Send my suggestion'}
      </button>
    </form>
  )
}
