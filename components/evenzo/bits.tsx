'use client'

import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Pct({ value, label, className }: { value: number | null; label?: string; className?: string }) {
  return (
    <span className={cn('inline-flex items-baseline gap-1 font-mono tabular-nums', className)}>
      {value === null ? (
        <span className="text-muted-foreground">no read</span>
      ) : (
        <span className="text-value">{value}%</span>
      )}
      {label && <span className="text-xs text-muted-foreground">{label}</span>}
    </span>
  )
}

export function Trend({ value }: { value: number | null }) {
  if (value === null) return <span className="font-mono text-xs text-muted-foreground">no trend yet</span>
  const sign = value > 0 ? '+' : ''
  return (
    <span className="font-mono text-xs tabular-nums text-value">
      {value > 0 ? '▲' : value < 0 ? '▼' : '■'} {sign}
      {value} pts
    </span>
  )
}

export function LiveDot({ on = true }: { on?: boolean }) {
  return (
    <span className="relative inline-flex size-2 shrink-0" aria-hidden="true">
      {on && <span className="absolute inset-0 animate-ping rounded-full bg-live opacity-60" />}
      <span className={cn('relative inline-flex size-2 rounded-full', on ? 'bg-live' : 'bg-muted-foreground/50')} />
    </span>
  )
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 px-4">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{children}</h2>
      {action}
    </div>
  )
}

export function Sheet({
  open,
  onClose,
  title,
  children,
  side = 'bottom',
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  side?: 'bottom' | 'left'
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !document.querySelector('[data-testid=share-sheet]') && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex overflow-hidden" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" aria-label="Close" className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />
      <div
        className={cn(
          'relative flex flex-col overflow-hidden border-border bg-card text-card-foreground shadow-2xl',
          side === 'bottom'
            ? 'mx-auto mt-auto max-h-[92dvh] w-full max-w-lg animate-in slide-in-from-bottom rounded-t-2xl border-t'
            : 'h-full w-[88%] max-w-sm animate-in slide-in-from-left border-r pl-[env(safe-area-inset-left)]',
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-border py-2 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]">
          <h2 className="text-base font-semibold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex size-11 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]">{children}</div>
      </div>
    </div>
  )
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="text-xs leading-relaxed text-muted-foreground">{hint}</span>}
    </label>
  )
}

export const inputClass =
  'h-12 w-full rounded-lg border border-input bg-background px-3 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
