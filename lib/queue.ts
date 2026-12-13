// Evenzo Digital Queue — fair, numbered, timed turns for high-demand items and Drop handoffs. Real tickets only.
import type { QueueStatus, QueueTicket } from './types'

export const SLOT_MINUTES = 8
export const ACTIVE_STATUSES: readonly QueueStatus[] = ['up_now', 'checked_in', 'on_deck', 'waiting']
export const isActiveTicket = (t: QueueTicket) => ACTIVE_STATUSES.includes(t.status)

export const queueKey = (scope: string, targetId: string) => scope + ':' + targetId

/**
 * Line order: whoever is already called (Up Now / Checked In) keeps their turn; then Founding Traders (priority #1..#50,
 * Drop lines only — first entry into every Sample Sale Drop); then everyone else in the order they joined.
 */
const calledRank = (t: QueueTicket) => (t.status === 'up_now' || t.status === 'checked_in' ? 0 : 1)
export function lineOrder(a: QueueTicket, b: QueueTicket) {
  return calledRank(a) - calledRank(b) || (a.priority ?? 1e9) - (b.priority ?? 1e9) || a.joinedAt - b.joinedAt || a.code.localeCompare(b.code)
}

/** Active tickets of one line, in line order (Founding Traders first on Drop lines, then join time). */
export function lineOf(tickets: Iterable<QueueTicket>, scope: string, targetId: string) {
  return [...tickets].filter((t) => t.scope === scope && t.targetId === targetId && isActiveTicket(t)).sort(lineOrder)
}

/** Next code for a line: Q-001, Q-002, … (never reused inside one line). */
export function nextCode(tickets: Iterable<QueueTicket>, scope: string, targetId: string) {
  let max = 0
  for (const t of tickets) if (t.scope === scope && t.targetId === targetId) max = Math.max(max, Number(t.code.slice(2)) || 0)
  return 'Q-' + String(max + 1).padStart(3, '0')
}

/** Estimated wait for a spot, strictly (position - 1) * slotMinutes. */
export const waitMinutes = (position: number, slotMinutes = SLOT_MINUTES) => Math.max(0, position - 1) * slotMinutes

/**
 * Auto-advance every line: the first active ticket is Up Now (or Checked In), the second On Deck, the rest Waiting.
 * A head ticket that passes its expiresAt without completing is expired and the next trader is promoted, so nobody gets stuck.
 * Mutates the tickets in place and returns true when anything changed.
 */
export function advanceQueues(state: { queue: Map<string, QueueTicket> }, now: number): boolean {
  let changed = false
  const lines = new Map<string, QueueTicket[]>()
  for (const t of state.queue.values()) {
    if (!isActiveTicket(t)) continue
    const k = queueKey(t.scope, t.targetId)
    const l = lines.get(k)
    if (l) l.push(t)
    else lines.set(k, [t])
  }
  for (const line of lines.values()) {
    line.sort(lineOrder)
    for (let guard = 0; guard < line.length + 1; guard++) {
      const head = line[0]
      if (head && (head.status === 'up_now' || head.status === 'checked_in') && head.expiresAt != null && now >= head.expiresAt) {
        head.status = 'expired'
        line.shift()
        changed = true
        continue
      }
      break
    }
    line.forEach((t, i) => {
      if (i === 0) {
        if (t.status !== 'up_now' && t.status !== 'checked_in') {
          t.status = 'up_now'
          t.calledAt = now
          t.expiresAt = now + t.slotMinutes * 60_000
          changed = true
        }
        return
      }
      const want: QueueStatus = i === 1 ? 'on_deck' : 'waiting'
      if (t.status !== want) {
        t.status = want
        t.calledAt = undefined
        t.expiresAt = undefined
        changed = true
      }
    })
  }
  return changed
}
