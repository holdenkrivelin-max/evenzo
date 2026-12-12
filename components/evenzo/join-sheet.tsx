'use client'

import { useState } from 'react'
import { AreaOptions } from './area-options'
import { send } from '@/lib/floor-client'
import { Field, Sheet, inputClass } from './bits'
import { AccountFields } from './account-fields'

export function JoinSheet({ open, onClose, onJoined }: { open: boolean; onClose: () => void; onJoined: () => void }) {
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  return (
    <Sheet open={open} onClose={onClose} title="Get your Digital Tag">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/evenzo-logo-512.png" alt="Evenzo" className="mx-auto mb-4 size-28 rounded-3xl shadow-[0_0_40px_rgba(16,199,154,0.35)]" />
      <p className="mb-4 text-center text-sm text-muted-foreground">Your Tag is who you are on Evenzo — verified, secure, yours. Then the floor is open.</p>
      <form
        className="flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault()
          setPending(true)
          setError(null)
          try {
            await send('/api/session', 'POST', Object.fromEntries(new FormData(e.currentTarget)))
            onJoined()
            onClose()
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not join')
          } finally {
            setPending(false)
          }
        }}
      >
        <Field label="Your trader name">
          <input name="name" required maxLength={30} autoComplete="nickname" autoCapitalize="words" spellCheck={false} placeholder="Maya" className={inputClass} />
        </Field>
        <p className="text-xs leading-relaxed text-muted-foreground">Evenzo is live across New York City (all 5 boroughs) and Long Island (Nassau & Suffolk). We started in Kips Bay, and every neighborhood trades together.</p>
        <Field label="Neighborhood">
          <select name="neighborhood" defaultValue="kips-bay" className={inputClass}>
            <AreaOptions />
          </select>
        </Field>
        <AccountFields />
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <button type="submit" disabled={pending} className="evz-cta-live min-h-12 rounded-lg bg-live font-semibold text-live-foreground disabled:opacity-50">
          {pending ? 'Joining…' : 'Go live'}
        </button>
      </form>
    </Sheet>
  )
}
