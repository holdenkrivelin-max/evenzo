import { Store } from 'lucide-react'
import { accountTypeOf, type AccountType } from '@/lib/catalog'
import { cn } from '@/lib/utils'

type BadgeTrader = { accountType?: AccountType; kind?: string }

export const isBusinessTrader = (t: BadgeTrader | null | undefined) => !!t && (t.accountType ? t.accountType === 'business' : accountTypeOf(t.kind) === 'business')

/** High-contrast gold pill shown next to every Business / Showroom trader. */
export function BusinessBadge({ trader, className }: { trader: BadgeTrader | null | undefined; className?: string }) {
  if (!isBusinessTrader(trader)) return null
  const label = trader?.kind === 'showroom' ? 'Showroom' : 'Business'
  return (
    <span
      data-testid="business-badge"
      data-label={label}
      className={cn('inline-flex shrink-0 items-center gap-1 rounded-full border border-value bg-value px-2 py-0.5 align-middle text-xs font-bold leading-none text-[#0B1226]', className)}
    >
      <Store className="size-3" aria-hidden="true" />
      {label}
    </span>
  )
}
