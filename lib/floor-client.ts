'use client'

import useSWR from 'swr'
import type { FloorPayload } from './types'

async function fetcher(url: string) {
  const res = await fetch(url, { cache: 'no-store' })
  if (!res.ok) throw new Error('The floor is unreachable right now')
  return (await res.json()) as FloorPayload
}

export function useFloor() {
  return useSWR('/api/floor', fetcher, { refreshInterval: 3000, revalidateOnFocus: true })
}

export async function send<T = unknown>(url: string, method: 'POST' | 'PATCH' | 'DELETE', body?: unknown) {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error((data as { error?: string }).error ?? 'Something went wrong')
  return data as T
}

export function timeAgo(at: number, now = Date.now()) {
  const s = Math.max(0, Math.round((now - at) / 1000))
  if (s < 10) return 'just now'
  if (s < 60) return `${s}s ago`
  const m = Math.round(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.round(h / 24)}d ago`
}

export function meetLabel(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
  timeZone: 'America/New_York',
  weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })
}
