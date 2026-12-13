import { Award } from 'lucide-react'
import { cn } from '@/lib/utils'

export const isFoundingNumber = (n: number | null | undefined): n is number => typeof n === 'number' && n >= 1 && n <= 50

/** THE FIRST 50: permanent gold Founding Trader stamp shown everywhere a founding trader's name appears. */
export function FoundingBadge({ num, className }: { num: number | null | undefined; className?: string }) {
  if (!isFoundingNumber(num)) return null
  return (
    <span
      data-testid="founding-badge"
      data-num={num}
      title={'Founding Trader #' + num + ' — one of the first 50 verified traders on Evenzo'}
      className={cn('inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[#FFC53D] bg-[#FFC53D]/15 px-2 py-0.5 align-middle text-xs font-bold leading-none text-[#FFC53D]', className)}
    >
      <Award className="size-3" aria-hidden="true" />
      Founding Trader #{num}
    </span>
  )
}
