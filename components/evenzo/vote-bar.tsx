'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { send } from '@/lib/floor-client'
import type { VoteTally } from '@/lib/types'
import { cn } from '@/lib/utils'

const fetchTally = async (url: string) => {
  const res = await fetch(url)
  if (!res.ok) return null
  return ((await res.json()) as { tally: VoteTally }).tally
}

export function voteText(t: VoteTally | null | undefined) {
  if (!t || t.total === 0 || t.pct === null) return 'No community votes yet — be the first to weigh in'
  return t.pct + '% of voters (' + t.total + ') say this trades'
}

/** Community "Would you trade?" matchup vote: real votes only, one per trader per matchup, tap again to take it back. */
export function VoteBar({ itemA, itemB, canVote }: { itemA: string; itemB: string; canVote: boolean }) {
  const key = '/api/votes?a=' + encodeURIComponent(itemA) + '&b=' + encodeURIComponent(itemB)
  const { data, mutate } = useSWR(key, fetchTally, { revalidateOnFocus: false })
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  async function cast(vote: 'would_trade' | 'stretch') {
    setError(null)
    setBusy(true)
    try {
      const r = await send<{ tally: VoteTally }>('/api/votes', 'POST', { itemA, itemB, vote })
      await mutate(r.tally, { revalidate: false })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save your vote')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-card p-3 text-foreground" aria-label="Would you trade? community vote" data-testid="vote-bar">
      <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Would you trade?</p>
      <p className="break-words text-sm" data-testid="vote-text" aria-live="polite">{voteText(data)}</p>
      {canVote ? (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" disabled={busy} aria-pressed={data?.mine === 'would_trade'} onClick={() => void cast('would_trade')}
            className={cn('min-h-11 rounded-lg border px-3 text-sm font-semibold disabled:opacity-50', data?.mine === 'would_trade' ? 'border-live bg-live/20 text-live' : 'border-border text-foreground')}>
            Would trade
          </button>
          <button type="button" disabled={busy} aria-pressed={data?.mine === 'stretch'} onClick={() => void cast('stretch')}
            className={cn('min-h-11 rounded-lg border px-3 text-sm font-semibold disabled:opacity-50', data?.mine === 'stretch' ? 'border-offer bg-offer/20 text-offer' : 'border-border text-foreground')}>
            Stretch
          </button>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">Verify your Tag to vote.</p>
      )}
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
