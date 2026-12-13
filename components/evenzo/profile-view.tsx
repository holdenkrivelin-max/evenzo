'use client'

import { FoundingBadge } from './founding-badge'
import { LegalHubCard } from './legal-hub'
import { TraderItemsDropdown } from './trader-items-dropdown'
import { useState } from 'react'
import { Award, BadgeCheck, LogOut, Stamp } from 'lucide-react'
import { getNeighborhood } from '@/lib/catalog'
import { send } from '@/lib/floor-client'
import type { FloorPayload, TradeStampView } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Avatar, PerkBadge } from './avatar'
import { fmtDuration } from '@/lib/traderead'
import { SectionTitle } from './bits'
import { CameraCapture } from './camera'
import { BusinessBadge } from './business-badge'
import { AccountFields } from './account-fields'
import { StampHandoffRecord } from './safe-handoff-card'
import { ShareButton } from './share'
import { businessShareLabel } from '@/lib/share'

const dateLabel = (at: number) => new Date(at).toLocaleDateString('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', year: 'numeric' })
const timeLabel = (at: number) => new Date(at).toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' })
const hoodName = (id: string) => (id === 'floor' ? 'The floor' : getNeighborhood(id as never)?.name ?? id)

/** Profile / Digital ID Tag: avatar, First Trade Deal, Trade Stamps passport and the Consistency perks track. */
export function ProfileView({ floor, onChange, onNeedVerify, onLeave, onReplayTour }: { floor: FloorPayload; onChange: () => void; onNeedVerify: () => void; onLeave: () => void; onReplayTour?: () => void }) {
  const me = floor.me
  const profile = floor.profile
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [acctOpen, setAcctOpen] = useState(false)
  if (!me || !profile) return <p className="p-8 text-center text-sm text-muted-foreground">Get your Tag to see your profile.</p>
  const { stamps, consistency: c } = profile
  const first = stamps.find((s) => s.first) ?? null

  async function setPhoto(id: string) {
    setBusy(true)
    setError(null)
    try {
      await send('/api/profile/avatar', 'POST', { photoId: id })
      setEditing(false)
      onChange()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update your avatar')
    } finally {
      setBusy(false)
    }
  }
  async function useDigitalId() {
    setBusy(true)
    setError(null)
    try {
      await send('/api/profile/avatar', 'POST', { useDigitalId: true })
      onChange()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update your avatar')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-5 pb-6 pt-4" data-testid="profile">
      <section className="mx-4 flex flex-col gap-4 rounded-2xl border border-border bg-card p-4" aria-label="Digital ID Tag">
        <div className="flex items-center gap-4">
          <Avatar trader={me} size={84} />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h2 className="flex min-w-0 flex-wrap items-center gap-2 text-lg font-bold leading-tight">
              <span className="break-words">{me.name}</span>
              <BusinessBadge trader={me} />
              <FoundingBadge num={me.foundingNumber} />
              <PerkBadge tier={me.consistencyTier} spotlight />
            </h2>
            {me.accountType === 'business' && me.businessName && <p data-testid="profile-business" className="break-words text-sm font-semibold text-value">{me.businessName}{me.businessFocus ? ' · ' + me.businessFocus : ''}</p>}
            <p className="font-mono text-xs text-muted-foreground">{me.tag}</p>
            {me.foundingNumber ? (
              <p data-testid="founding-stamp-callout" className="rounded-lg border border-[#FFC53D]/60 bg-[#FFC53D]/10 px-2 py-1 text-xs font-semibold text-[#FFC53D]">
                Founding Trader Stamp #{me.foundingNumber} of 50 · permanent{me.foundingIssuedAt ? ' · issued ' + new Date(me.foundingIssuedAt).toLocaleDateString('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', year: 'numeric' }) : ''}
              </p>
            ) : null}
            <p className="flex items-center gap-1 text-xs">
              {me.idVerified ? <><BadgeCheck className="size-4 text-live" aria-hidden="true" /> <span className="text-live">Digital ID verified</span></> : <button type="button" onClick={onNeedVerify} className="font-semibold text-offer underline">Verify your Tag</button>}
              <span className="text-muted-foreground"> · {hoodName(me.neighborhood)}</span>
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-xs text-muted-foreground">
            {me.customAvatar ? 'Your avatar is a fresh profile photo.' : me.idVerified ? 'Your avatar is your live Digital ID photo.' : 'Verify your Tag and your live Digital ID photo becomes your avatar — or take a profile photo now.'}
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setEditing((v) => !v)} aria-expanded={editing} className="min-h-11 rounded-lg border border-live/50 px-3 text-sm font-semibold text-live">
              {editing ? 'Cancel' : 'Update my avatar'}
            </button>
            {me.customAvatar && me.idVerified && (
              <button type="button" disabled={busy} onClick={useDigitalId} className="min-h-11 rounded-lg border border-border px-3 text-sm disabled:opacity-50">Use my Digital ID photo</button>
            )}
          </div>
          <div className="flex flex-wrap gap-2" data-testid="profile-share-row">
            <ShareButton kind="trader" mode="floor" id={me.id} name={me.businessName || me.name} label="Share My Floor" testid="share-floor" />
            <ShareButton kind="trader" mode="profile" id={me.id} name={me.name} label="Share Digital Tag" testid="share-digital-tag" />
            {me.accountType === 'business' && <ShareButton kind="business" id={me.id} name={me.businessName || me.name} noun={businessShareLabel(me.kind).noun} label={businessShareLabel(me.kind).button} testid="share-business" />}
          </div>
          {editing && <CameraCapture purpose="avatar" label="Take a fresh profile photo" onCaptured={(id) => void setPhoto(id)} />}
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        </div>
      </section>

      <section className="mx-4 flex flex-col gap-3 rounded-2xl border border-border bg-card p-4" aria-label="Account type" data-testid="profile-account">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold">{me.accountType === 'business' ? 'Business / Showroom account' : 'Individual account'}</p>
          <button type="button" onClick={() => setAcctOpen((v) => !v)} aria-expanded={acctOpen} data-testid="profile-account-edit" className="min-h-11 rounded-lg border border-value/60 px-3 text-sm font-semibold text-value">
            {acctOpen ? 'Cancel' : me.accountType === 'business' ? 'Edit business info' : 'Switch to Business / Showroom'}
          </button>
        </div>
        <p className="text-sm text-soft">Individuals, local shops, brands, studios &amp; showrooms all trade here. Every item still needs a real photo and its story.</p>
        {acctOpen && (
          <form
            className="flex flex-col gap-3"
            onSubmit={async (e) => {
              e.preventDefault()
              setBusy(true)
              setError(null)
              try {
                await send('/api/profile/account', 'POST', Object.fromEntries(new FormData(e.currentTarget)))
                setAcctOpen(false)
                onChange()
              } catch (err) {
                setError(err instanceof Error ? err.message : 'Could not update your account')
              } finally {
                setBusy(false)
              }
            }}
          >
            <AccountFields initialKind={me.kind} initialBusinessName={me.businessName ?? ''} initialBusinessFocus={me.businessFocus ?? ''} />
            <button type="submit" disabled={busy} data-testid="profile-account-save" className="min-h-12 rounded-xl bg-value text-base font-bold text-[#0B1226] disabled:opacity-50">Save account</button>
          </form>
        )}
      </section>

      <section className="mx-4 flex flex-col gap-3 rounded-2xl border border-value/40 bg-value/5 p-4" aria-label="First Trade Deal">
        <div className="flex items-center gap-3">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-value text-value" aria-hidden="true"><Stamp className="size-6" /></span>
          <div className="flex min-w-0 flex-col">
            <p className="text-xs font-semibold uppercase tracking-widest text-value">First Trade Deal</p>
            {first ? (
              <p data-testid="first-trade" className="break-words text-base font-semibold">First trade deal · {dateLabel(first.stampedAt)}</p>
            ) : (
              <p data-testid="first-trade-empty" className="text-sm text-muted-foreground">No trade stamps yet — complete your first swap to earn your First Trade Deal stamp.</p>
            )}
          </div>
        </div>
        {first && <p className="text-xs text-muted-foreground">Official stamp <span className="font-mono text-value">{first.code}</span> · {first.type} · {timeLabel(first.stampedAt)} ET. This date is permanent.</p>}
      </section>

      <section className="flex flex-col gap-3" aria-label="Consistency perks">
        <SectionTitle>Consistency · perks track</SectionTitle>
        <div className="mx-4 flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
          <p className="flex items-center gap-2 text-sm font-semibold"><Award className="size-5 shrink-0 text-offer" aria-hidden="true" /> {c.message}</p>
          <dl className="grid grid-cols-2 gap-2 text-sm" data-testid="consistency-stats">
            <Stat label="Stamped trades" value={String(c.total)} />
            <Stat label="Active weeks" value={String(c.activeWeeks)} />
            <Stat label="Weekly streak" value={c.currentStreak + ' now · best ' + c.bestStreak} />
            <Stat label="Active months" value={String(c.activeMonths)} />
            <div className="col-span-2 rounded-lg bg-surface p-2">
              <dt className="text-xs uppercase tracking-wider text-muted-foreground">Clean handoff rate</dt>
              <dd className="font-mono text-sm">{c.clean.ratePct === null ? 'No handoffs yet' : c.clean.ratePct + '% · ' + c.clean.completed + ' completed · ' + c.clean.stalled + ' expired or stalled'}</dd>
            </div>
          </dl>
          {c.next ? (
            <div className="flex flex-col gap-2" data-testid="next-tier">
              <p className="text-sm">Next: <span className="font-semibold text-live">{c.next.name}</span> <span className="text-xs text-muted-foreground">· {c.next.rule}</span></p>
              <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={c.next.progress} aria-label={'Progress toward ' + c.next.name} className="h-3 w-full overflow-hidden rounded-full bg-secondary">
                <div className="h-full rounded-full bg-live" style={{ width: c.next.progress + '%' }} />
              </div>
              <p className="font-mono text-xs text-muted-foreground">{c.next.progress}% · {c.next.needs.map((n) => n.label + ' ' + Math.min(n.have, n.need) + '/' + n.need).join(c.next.mode === 'any' ? ' or ' : ' · ')}</p>
              <p className="text-xs text-muted-foreground">Unlocks: {c.next.perks.join(' · ')}</p>
            </div>
          ) : (
            <p className="text-sm font-semibold text-live">You are a Floor Anchor — every consistency perk is unlocked. Thank you for staying on Evenzo.</p>
          )}
        </div>
        <ol className="mx-4 flex flex-col gap-2" data-testid="ladder">
          {c.ladder.map((r) => (
            <li key={r.tier} className={cn('flex flex-col gap-1 rounded-xl border p-3', r.unlocked ? 'border-live/50 bg-live/5' : 'border-border bg-card opacity-90')}>
              <p className="flex items-center justify-between gap-2 text-sm font-semibold">
                <span>{r.name}</span>
                <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', r.unlocked ? 'bg-live/15 text-live' : 'bg-secondary text-muted-foreground')}>{r.unlocked ? 'Unlocked' : 'Locked'}</span>
              </p>
              <p className="text-xs text-muted-foreground">{r.rule}</p>
              <ul className="flex flex-col gap-0.5 text-xs">
                {r.perks.map((p) => (
                  <li key={p.name} className="break-words"><span className="font-medium">{p.name}</span> <span className="text-muted-foreground">— {p.detail}</span></li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-3" aria-label="Trade Stamps">
        <SectionTitle>Trade Stamps · {stamps.length}</SectionTitle>
        {stamps.length === 0 ? (
          <p data-testid="stamps-empty" className="mx-4 rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">No trade stamps yet — complete your first swap to earn your First Trade Deal stamp.</p>
        ) : (
          <ul className="mx-4 flex flex-col gap-2" data-testid="stamps">
            {stamps.map((s) => <StampRow key={s.id} s={s} />)}
          </ul>
        )}
      </section>

      <LegalHubCard />

      {onReplayTour && (
        <button type="button" onClick={onReplayTour} className="mx-4 flex min-h-11 items-center justify-center gap-2 self-start rounded-lg border border-value/50 px-4 text-sm font-semibold text-value">
          Replay Floor Tour
        </button>
      )}
      <button type="button" onClick={onLeave} className="mx-4 flex min-h-11 items-center justify-center gap-2 self-start rounded-lg border border-border px-4 text-sm text-muted-foreground" aria-label="Leave the floor">
        <LogOut className="size-4" aria-hidden="true" /> Leave the floor
      </button>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-surface p-2">
      <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="font-mono text-sm">{value}</dd>
    </div>
  )
}

function StampRow({ s }: { s: TradeStampView }) {
  return (
    <li data-testid="stamp" className={cn('flex min-w-0 flex-col gap-1 rounded-xl border bg-card p-3', s.first ? 'border-value/50' : 'border-border')}>
      <p className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono font-semibold text-value">{s.code}</span>
        <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold">{s.type}{s.first ? ' · First Trade Deal' : ''}</span>
      </p>
      <p className="break-words text-sm">Gave <span className="text-offer">{s.gave.join(', ')}</span> · got <span className="text-live">{s.got.join(', ')}</span></p>
      <p className="flex min-w-0 flex-wrap items-center gap-2 text-xs text-muted-foreground">
        {s.counterpart && <Avatar trader={s.counterpart} size={22} />}
        {s.counterpart && <TraderItemsDropdown trader={s.counterpart} />}
        <span className="min-w-0 break-words">with {s.counterpart?.name ?? s.counterpartName} · {hoodName(s.neighborhood)} · {dateLabel(s.stampedAt)}, {timeLabel(s.stampedAt)} ET</span>
      </p>
      {s.handoff && <StampHandoffRecord handoff={s.handoff} />}
      <ShareButton kind="stamp" id={s.id} name={s.gave.join(', ') + ' ⇄ ' + s.got.join(', ')} label="Share Trade Stamp" testid="share-stamp" className="self-start" />
      {s.durationMs !== null && <p data-testid="stamp-duration" className="text-xs font-medium text-live">Completed in {fmtDuration(s.durationMs)}</p>}
    </li>
  )
}
