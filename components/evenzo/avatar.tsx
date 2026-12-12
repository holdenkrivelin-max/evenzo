'use client'

import { createContext, useContext, useState } from 'react'
import type { ConsistencyTier, TraderSummary } from '@/lib/types'
import { cn } from '@/lib/utils'

/** Avatars are photos shared between signed-in traders only; visitors browsing the floor see the monogram. */
const AvatarAccess = createContext(false)
export const AvatarAccessProvider = AvatarAccess.Provider

type AvatarTrader = Pick<TraderSummary, 'id' | 'name' | 'avatarUrl' | 'idVerified' | 'monogram'>
const MONO_BG = ['#FF6A52', '#10C79A', '#FFC53D']
const monoBg = (id: string) => MONO_BG[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % MONO_BG.length]

/** Circular profile avatar: live Digital ID photo (or a fresh profile photo), Evenzo monogram when there is none, a subtle ring when ID-verified. */
export function Avatar({ trader, size = 32, className }: { trader: AvatarTrader; size?: number; className?: string }) {
  const canSee = useContext(AvatarAccess)
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const url = canSee && trader.avatarUrl && failedUrl !== trader.avatarUrl ? trader.avatarUrl : null
  return (
    <span
      data-testid="avatar"
      data-verified={trader.idVerified ? 'true' : 'false'}
      data-kind={url ? 'photo' : 'monogram'}
      className={cn(
        'relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full font-bold text-[#0B1226]',
        trader.idVerified ? 'ring-2 ring-live ring-offset-2 ring-offset-card' : 'ring-1 ring-border',
        className,
      )}
      style={{ width: size, height: size, backgroundColor: url ? '#0B1226' : monoBg(trader.id), fontSize: Math.max(10, Math.round(size * 0.4)) }}
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={trader.name + ' profile avatar'} loading="lazy" onError={() => setFailedUrl(url)} className="size-full object-cover" />
      ) : (
        <span aria-hidden="true">{trader.monogram}</span>
      )}
    </span>
  )
}

const PERK_STYLE: Record<'steady' | 'regular' | 'anchor', { label: string; cls: string }> = {
  steady: { label: 'Steady', cls: 'border-live/60 bg-live/10 text-live' },
  regular: { label: 'Regular', cls: 'border-value/60 bg-value/10 text-value' },
  anchor: { label: 'Floor Anchor', cls: 'border-offer/60 bg-offer/10 text-offer' },
}

/** Consistency badge shown by a trader's name once Steady, Regular or Floor Anchor is earned. Regular and up also carry Floor Spotlight on listings. */
export function PerkBadge({ tier, spotlight = false }: { tier: ConsistencyTier | null | undefined; spotlight?: boolean }) {
  if (!tier || tier === 'first-stamp') return null
  const p = PERK_STYLE[tier]
  return (
    <span className="inline-flex shrink-0 items-center gap-1">
      <span data-testid="perk-badge" data-tier={tier} className={cn('rounded-full border px-1.5 py-0.5 text-[10px] font-semibold leading-none', p.cls)}>{p.label}</span>
      {spotlight && (tier === 'regular' || tier === 'anchor') && (
        <span data-testid="spotlight-badge" className="rounded-full border border-value/60 bg-value/10 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-value">Floor Spotlight</span>
      )}
    </span>
  )
}
