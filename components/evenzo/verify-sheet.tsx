'use client'

import { useState } from 'react'
import { BadgeCheck, Fingerprint, ShieldCheck } from 'lucide-react'
import { startRegistration } from '@simplewebauthn/browser'
import { send } from '@/lib/floor-client'
import type { TraderSummary } from '@/lib/types'
import { Sheet } from './bits'
import { CameraCapture } from './camera'

/** Digital ID Tag verification: a live in-app selfie + a passkey bound to this device (Face ID / fingerprint / PIN). */
export function VerifySheet({ open, onClose, me, onVerified }: { open: boolean; onClose: () => void; me: TraderSummary | null; onVerified: () => void }) {
  const [selfieId, setSelfieId] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function finish() {
    if (!selfieId) return
    setPending(true)
    setError(null)
    try {
      const res = await fetch('/api/verify?op=register', { cache: 'no-store' })
      const optionsJSON = await res.json()
      if (!res.ok) throw new Error(optionsJSON.error ?? 'Could not start verification')
      const attestation = await startRegistration({ optionsJSON })
      await send('/api/verify', 'POST', { attestation, selfieId })
      onVerified()
      onClose()
    } catch (e) {
      setError(e instanceof Error ? (e.name === 'NotAllowedError' ? 'The passkey step was cancelled — try again.' : e.message) : 'Verification failed')
    } finally {
      setPending(false)
    }
  }

  return (
    <Sheet open={open} onClose={onClose} title="Verify your Digital ID Tag">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3 rounded-xl border border-live/40 bg-live/10 p-3">
          <ShieldCheck className="size-8 shrink-0 text-live" aria-hidden="true" />
          <div className="flex flex-col">
            <span className="font-mono text-sm">{me?.tag ?? 'EVZ-····-····'}</span>
            <span className="text-xs text-muted-foreground">Browsing is open to everyone. Every trade on Evenzo is between verified Tags.</span>
          </div>
        </div>
        {me?.tagVerified ? (
          <p className="flex items-center gap-2 text-sm text-live"><BadgeCheck className="size-5" aria-hidden="true" /> Your Tag is verified.</p>
        ) : (
          <>
            <ol className="flex flex-col gap-1 text-sm text-muted-foreground">
              <li>1. A live selfie with the in-app camera — traders see it on your Tag so the face at the handoff matches.</li>
              <li>2. A passkey locked to this device (Face ID, fingerprint or PIN). It can’t be copied or phished, so your Tag can’t be taken over — and every trade you accept is confirmed with it.</li>
            </ol>
            <CameraCapture purpose="selfie" label="Take a live selfie" onCaptured={(id) => setSelfieId(id)} />
            <button
              type="button"
              disabled={!selfieId || pending}
              onClick={finish}
              className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-live font-semibold text-live-foreground disabled:opacity-50"
            >
              <Fingerprint className="size-5" aria-hidden="true" />
              {pending ? 'Checking…' : 'Lock my Tag with a passkey'}
            </button>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </>
        )}
      </div>
    </Sheet>
  )
}
