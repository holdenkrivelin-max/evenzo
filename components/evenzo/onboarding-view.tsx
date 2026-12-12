'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Image from 'next/image'
import { ArrowLeft, ArrowRight, BadgeCheck, Compass, Fingerprint, ListOrdered, LogIn, MapPin, ShieldCheck, Sparkles, Stamp, UserPlus, X } from 'lucide-react'
import { browserSupportsWebAuthn, startAuthentication } from '@simplewebauthn/browser'
import { send } from '@/lib/floor-client'
import { cn } from '@/lib/utils'
import { AreaOptions } from './area-options'
import { Field, inputClass } from './bits'
import { AccountFields } from './account-fields'
import { useLegalHub } from './legal-hub'

const EVERYONE_WELCOME = 'Individuals, local shops, brands, studios & showrooms—everyone who trades is welcome on the Evenzo Showroom Floor.'

export type OnboardingMode = 'welcome' | 'signup' | 'signin' | 'tour'
export const ONBOARDING_DISMISSED_KEY = 'evz_onboarding_dismissed'

const TOUR = [
  {
    icon: Compass,
    title: 'The Live Trading Floor',
    body: 'Trade across 43 categories — from video games, PSA graded cards and art to vehicles, sealed pantry finds, pet gear and tech — across all 5 NYC boroughs and Long Island (Nassau & Suffolk).',
    points: [EVERYONE_WELCOME, 'Designer and non-designer, vintage, old and new — everything has trade value.', 'Every listing shows Make/Brand, Model, Year, Type and Condition.'],
  },
  {
    icon: ShieldCheck,
    title: 'Verified Digital ID & Product Tags',
    body: 'A live selfie plus a device passkey means real neighbors on the floor. Every item gets a Digital Product Tag with fresh in-app camera photos, checked again at the handoff so every swap is safe and honest.',
    points: ['Entire trade in minutes — nothing left on the curb. Every swap, luxury or everyday, is a quick in-person handoff at a verified Safe Trade Spot: tap I’m Here, scan the Product Tag, done.', 'Every trader — individuals and businesses alike — attaches a real photo and the story and significance behind every item, so nothing is ever a blank listing.', 'Browsing is open to everyone; trading is for verified Tags.', 'Cleanliness, safety and freshness guidelines are built into every category.'],
  },
  {
    icon: Sparkles,
    title: 'Beck & Becka · Trade Experts',
    body: 'Two dedicated experts. Beck finds trade matches and what you can trade up for. Becka gives brand, value and area breakdowns, real full-trade completion times, and real decision percentages.',
    points: ['Community “Would you trade?” votes come from real verified traders.', 'Percentages and times come from real activity — never made-up numbers.'],
  },
  {
    icon: ListOrdered,
    title: 'Evenzo Digital Queue & Drops',
    body: 'Numbered virtual queue tickets (Q-001, Q-002) with fast 8-minute turn slots, so nobody waits in a line — plus scheduled Drops and Sample-Sale trades.',
    points: ['See Up Now, On Deck or your place in line on your ticket.', 'Turns advance automatically on check-in, completion, pass or expiry.'],
  },
  {
    icon: Stamp,
    title: 'Trade Stamps & Consistency Perks',
    body: 'Every completed swap earns an official EVZ Trade Stamp, locks in your permanent First Trade Deal date, and unlocks real Consistency perks as you keep trading.',
    points: ['Your stamps live in your Trade Stamps passport on your Profile.', 'Consistency tracks stamped trades, active weeks and clean handoffs.'],
  },
] as const

async function getJson(url: string) {
  const res = await fetch(url, { cache: 'no-store' })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error((data as { error?: string }).error ?? 'Something went wrong')
  return data as Record<string, unknown>
}

export function OnboardingView({
  initialMode = 'welcome',
  signedIn,
  onClose,
  onAuthed,
}: {
  initialMode?: OnboardingMode
  signedIn: boolean
  onClose: () => void
  onAuthed: (isNew: boolean) => void
}) {
  const [mode, setMode] = useState<OnboardingMode>(initialMode)
  const [step, setStep] = useState(0)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  const go = (m: OnboardingMode) => {
    if (m === 'tour') setStep(0)
    setMode(m)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Evenzo"
      data-testid="onboarding"
      className="fixed inset-0 z-[60] overflow-y-auto overflow-x-hidden bg-background text-foreground"
    >
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(16,199,154,0.16),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(255,106,82,0.14),transparent_55%)]" aria-hidden="true" />
      <div className="relative mx-auto flex min-h-dvh w-full max-w-lg flex-col px-4 sm:max-w-xl sm:px-6 lg:max-w-2xl pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="flex items-center justify-between gap-2">
          {mode !== 'welcome' ? (
            <button type="button" onClick={() => go('welcome')} className="flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm text-soft" aria-label="Back to welcome">
              <ArrowLeft className="size-4" aria-hidden="true" /> Back
            </button>
          ) : (
            <span className="text-sm font-semibold uppercase tracking-[0.2em] text-live">Evenzo</span>
          )}
          <button type="button" onClick={onClose} className="flex min-h-11 items-center gap-1 rounded-lg border border-border px-3 text-sm text-soft" aria-label={signedIn ? 'Close the floor tour' : 'Browse the floor'}>
            <X className="size-4" aria-hidden="true" /> {signedIn ? 'Close' : 'Browse floor'}
          </button>
        </div>

        {mode === 'welcome' && <Welcome signedIn={signedIn} go={go} onClose={onClose} />}
        {mode === 'tour' && <Tour step={step} setStep={setStep} go={go} signedIn={signedIn} onClose={onClose} />}
        {mode === 'signup' && <SignUp onAuthed={() => onAuthed(true)} go={go} />}
        {mode === 'signin' && <SignIn onAuthed={() => onAuthed(false)} go={go} />}
      </div>
    </div>
  )
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3 text-center short:col-start-1">
      <Image
        src="/evenzo-logo-512.png"
        alt="Evenzo logo"
        width={compact ? 72 : 112}
        height={compact ? 72 : 112}
        priority
        className={cn('rounded-3xl shadow-[0_0_44px_rgba(16,199,154,0.35)]', compact ? 'size-[72px]' : 'size-28 short:size-20')}
      />
      <span className="inline-flex items-center gap-1.5 rounded-full border border-value/40 bg-value/10 px-3 py-1 text-sm font-semibold text-value">
        <MapPin className="size-3.5" aria-hidden="true" /> NYC + Long Island · 5 boroughs + Nassau &amp; Suffolk
      </span>
    </div>
  )
}

function Welcome({ signedIn, go, onClose }: { signedIn: boolean; go: (m: OnboardingMode) => void; onClose: () => void }) {
  return (
    <div className="flex flex-1 flex-col justify-center gap-6 py-4 short:grid short:grid-cols-2 short:items-center short:gap-5" data-testid="onboarding-welcome">
      <Brand />
      <div className="flex flex-col gap-2 text-center short:col-start-1">
        <h2 className="text-balance text-3xl sm:text-4xl font-bold leading-tight tracking-tight">Welcome to the Evenzo Trading Floor</h2>
        <p className="text-balance text-base font-medium text-foreground">Trade what you have for what you really want.</p>
        <p className="text-sm text-soft">Real data. Zero cash. Zero middlemen.</p>
        <p data-testid="onb-everyone" className="rounded-lg border border-live/40 bg-live/10 px-3 py-2 text-sm font-semibold text-foreground">{EVERYONE_WELCOME}</p>
        <p data-testid="onb-story-rule" className="text-sm font-medium text-value">Every item — from individuals and businesses alike — comes with a real photo and its story, so nothing is ever a blank listing.</p>
      </div>
      <div className="flex flex-col gap-3 short:col-start-2 short:row-span-2 short:row-start-1">
        {!signedIn && (
          <>
            <button type="button" onClick={() => go('signup')} data-testid="onb-signup" className="evz-cta-offer flex min-h-14 items-center justify-center gap-2 rounded-xl bg-offer text-base font-bold text-offer-foreground shadow-lg">
              <UserPlus className="size-5" aria-hidden="true" /> Sign Up
            </button>
            <button type="button" onClick={() => go('signin')} data-testid="onb-signin" className="evz-cta-live flex min-h-14 items-center justify-center gap-2 rounded-xl text-base font-bold">
              <LogIn className="size-5" aria-hidden="true" /> Sign In
            </button>
          </>
        )}
        <button type="button" onClick={() => go('tour')} data-testid="onb-tour" className="evz-cta-value flex min-h-14 items-center justify-center gap-2 rounded-xl bg-value text-base font-bold text-value-foreground shadow-lg">
          <Compass className="size-5" aria-hidden="true" /> Tour the Evenzo Trading Floor
        </button>
        <button type="button" onClick={onClose} className="min-h-11 text-sm text-soft underline">
          {signedIn ? 'Back to the floor' : 'Explore the Live Floor without signing in'}
        </button>
      </div>
    </div>
  )
}

function Tour({ step, setStep, go, signedIn, onClose }: { step: number; setStep: (n: number) => void; go: (m: OnboardingMode) => void; signedIn: boolean; onClose: () => void }) {
  const s = TOUR[step]
  const Icon = s.icon
  const last = step === TOUR.length - 1
  return (
    <div className="flex flex-1 flex-col gap-4 py-3" data-testid="onboarding-tour">
      <p className="text-center text-sm font-semibold uppercase tracking-[0.2em] text-value">Tour the Evenzo Trading Floor · Step {step + 1} of {TOUR.length}</p>
      <section className="flex flex-1 flex-col gap-4 rounded-2xl border border-border bg-card p-5" aria-live="polite">
        <div className="flex items-center gap-3">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-live/15 text-live"><Icon className="size-7" aria-hidden="true" /></span>
          <div className="flex min-w-0 flex-col">
            <span className="font-mono text-sm text-soft">0{step + 1}</span>
            <h2 className="text-balance text-xl font-bold leading-tight">{s.title}</h2>
          </div>
        </div>
        <p className="text-base leading-relaxed">{s.body}</p>
        <ul className="flex flex-col gap-2 text-sm text-soft">
          {s.points.map((p) => (
            <li key={p} className="flex gap-2"><BadgeCheck className="mt-0.5 size-4 shrink-0 text-live" aria-hidden="true" /><span>{p}</span></li>
          ))}
        </ul>
        {last && (
          <div data-testid="tour-blueprint-callout" className="flex flex-col items-start gap-2 rounded-xl border-2 border-value/60 bg-value/10 p-3">
            <span className="inline-flex items-center rounded-full border border-value/60 bg-value/15 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-value">Blueprint · Coming with Licensed Partners</span>
            <p className="text-sm font-bold leading-snug">What&apos;s Next on Evenzo: Future Asset Swaps Blueprint</p>
            <p className="text-sm leading-relaxed text-soft">Stocks, Crypto (Bitcoin) &amp; Currencies — instant swaps as simple as trading a $20 for two $10s, coming with licensed partners. Find it on the Trade Read (Ask) tab and on the Live Floor.</p>
          </div>
        )}
        <div className="mt-auto grid grid-cols-5 gap-1.5 pt-2" aria-hidden="true">
          {TOUR.map((t, i) => (
            <span key={t.title} className={cn('h-1.5 rounded-full', i <= step ? 'bg-value' : 'bg-secondary')} />
          ))}
        </div>
      </section>
      <div className="flex justify-center gap-1" role="tablist" aria-label="Tour steps">
        {TOUR.map((t, i) => (
          <button key={t.title} type="button" role="tab" aria-selected={i === step} aria-label={'Step ' + (i + 1) + ': ' + t.title} onClick={() => setStep(i)} className="flex size-11 items-center justify-center rounded-full">
            <span className={cn('block rounded-full', i === step ? 'size-3.5 bg-value' : 'size-3 bg-soft/70')} />
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} className="flex min-h-12 items-center justify-center gap-1 rounded-xl border border-border px-4 text-base font-semibold disabled:opacity-40">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back
        </button>
        {!last ? (
          <button type="button" onClick={() => setStep(step + 1)} className="flex min-h-12 items-center justify-center gap-1 rounded-xl bg-value px-4 text-base font-bold text-value-foreground">
            Next <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        ) : (
          <button type="button" onClick={() => setStep(0)} className="flex min-h-12 items-center justify-center rounded-xl border border-value/60 px-4 text-base font-semibold text-value">
            Restart tour
          </button>
        )}
      </div>
      {last && (
        <div className="flex flex-col gap-2" data-testid="tour-finish">
          {!signedIn && (
            <>
              <button type="button" onClick={() => go('signup')} data-testid="tour-signup" className="evz-cta-offer flex min-h-13 items-center justify-center gap-2 rounded-xl bg-offer text-base font-bold text-offer-foreground">
                <UserPlus className="size-5" aria-hidden="true" /> Sign Up Now
              </button>
              <button type="button" onClick={() => go('signin')} data-testid="tour-signin" className="evz-cta-live flex min-h-13 items-center justify-center gap-2 rounded-xl text-base font-bold">
                <LogIn className="size-5" aria-hidden="true" /> Sign In
              </button>
            </>
          )}
          <button type="button" onClick={onClose} className="min-h-13 rounded-xl border border-value/60 bg-value/10 text-base font-bold text-value">
            Explore the Live Floor
          </button>
        </div>
      )}
    </div>
  )
}

function SignUp({ onAuthed, go }: { onAuthed: () => void; go: (m: OnboardingMode) => void }) {
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setPending(true)
    setError(null)
    try {
      await send('/api/session', 'POST', Object.fromEntries(new FormData(e.currentTarget)))
      onAuthed()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign up')
    } finally {
      setPending(false)
    }
  }
  return (
    <div className="flex flex-1 flex-col gap-4 py-3" data-testid="onboarding-signup">
      <Brand compact />
      <div className="text-center">
        <h2 className="text-2xl font-bold">Sign Up · new trader</h2>
        <p className="mt-1 text-sm text-soft">Get your Digital ID Tag, then verify it with a live selfie and a device passkey.</p>
        <p data-testid="onb-signup-everyone" className="mt-2 rounded-lg border border-live/40 bg-live/10 px-3 py-2 text-sm font-semibold text-foreground">{EVERYONE_WELCOME}</p>
        <p data-testid="onb-signup-story-rule" className="mt-2 rounded-lg border border-value/40 bg-value/10 px-3 py-2 text-sm font-medium text-foreground">Every trader — individuals and businesses alike — attaches a real photo and the story and significance behind every item they list, so nothing is ever a blank listing.</p>
        <LegalLink />
      </div>
      <form className="flex flex-col gap-4" onSubmit={submit}>
        <Field label="Your name or handle">
          <input name="name" required minLength={2} maxLength={30} autoComplete="nickname" autoCapitalize="words" spellCheck={false} data-testid="signup-name" placeholder="Maya" className={inputClass} />
        </Field>
        <Field label="Neighborhood (NYC or Long Island)">
          <select name="neighborhood" defaultValue="kips-bay" className={inputClass}>
            <AreaOptions />
          </select>
        </Field>
        <AccountFields />
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <button type="submit" disabled={pending} data-testid="signup-submit" className="evz-cta-offer min-h-13 rounded-xl bg-offer text-base font-bold text-offer-foreground disabled:opacity-50">
          {pending ? 'Creating your Tag…' : 'Create my Digital ID Tag'}
        </button>
      </form>
      <p className="text-center text-sm text-soft">
        Already on Evenzo?{' '}
        <button type="button" onClick={() => go('signin')} className="inline-flex min-h-11 items-center px-2 font-semibold text-live underline">Sign In</button>
      </p>
    </div>
  )
}

function SignIn({ onAuthed, go }: { onAuthed: () => void; go: (m: OnboardingMode) => void }) {
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState<'handle' | 'passkey' | null>(null)
  const [needsPasskey, setNeedsPasskey] = useState<{ handle: string; name: string } | null>(null)
  const [welcome, setWelcome] = useState<string | null>(null)

  async function assertWith(query: string) {
    const data = await getJson('/api/session/signin' + query)
    if (data.method === 'handle') {
      const handle = new URLSearchParams(query.slice(1)).get('handle') ?? ''
      await send('/api/session/signin', 'POST', { handle })
      return
    }
    if (!browserSupportsWebAuthn()) throw new Error('This browser does not support passkeys, and this account is verified with a passkey.')
    const assertion = await startAuthentication({ optionsJSON: data.options as never })
    await send('/api/session/signin', 'POST', { assertion })
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const handle = String(new FormData(e.currentTarget).get('handle') ?? '').trim()
    setPending('handle')
    setError(null)
    try {
      const data = await getJson('/api/session/signin?handle=' + encodeURIComponent(handle))
      if (data.method === 'passkey') {
        const t = data.trader as { name: string } | null
        setNeedsPasskey({ handle, name: t?.name ?? handle })
        return
      }
      await send('/api/session/signin', 'POST', { handle })
      setWelcome((data.trader as { name: string } | null)?.name ?? null)
      onAuthed()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in')
    } finally {
      setPending(null)
    }
  }

  async function passkey(query: string) {
    setPending('passkey')
    setError(null)
    try {
      await assertWith(query)
      onAuthed()
    } catch (err) {
      const e = err as Error
      setError(e?.name === 'NotAllowedError' ? 'The passkey check was cancelled or no Evenzo passkey was found on this device.' : e?.message ?? 'Could not sign in')
    } finally {
      setPending(null)
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-4 py-3" data-testid="onboarding-signin">
      <Brand compact />
      <div className="text-center">
        <h2 className="text-2xl font-bold">Sign In · returning trader</h2>
        <p className="mt-1 text-sm text-soft">Restore your exact account — Profile Avatar, Digital ID Tag, Trade Stamps and Consistency perks.</p>
      </div>

      {needsPasskey ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-live/40 bg-live/5 p-4" data-testid="signin-passkey-needed">
          <p className="text-sm">Welcome back, <span className="font-semibold">{needsPasskey.name}</span>. This account is verified, so confirm it is you with the passkey on your device.</p>
          <button type="button" disabled={pending !== null} onClick={() => passkey('?handle=' + encodeURIComponent(needsPasskey.handle))} className="evz-cta-live flex min-h-13 items-center justify-center gap-2 rounded-xl bg-live text-base font-bold text-live-foreground disabled:opacity-50">
            <Fingerprint className="size-5" aria-hidden="true" /> {pending === 'passkey' ? 'Checking…' : 'Confirm with my passkey'}
          </button>
          <button type="button" onClick={() => { setNeedsPasskey(null); setError(null) }} className="min-h-11 text-sm text-soft underline">Use a different name or Tag</button>
        </div>
      ) : (
        <>
          <button type="button" disabled={pending !== null} onClick={() => passkey('')} data-testid="signin-passkey" className="evz-cta-live flex min-h-13 items-center justify-center gap-2 rounded-xl bg-live text-base font-bold text-live-foreground disabled:opacity-50">
            <Fingerprint className="size-5" aria-hidden="true" /> {pending === 'passkey' ? 'Checking…' : 'Sign in with my device passkey'}
          </button>
          <div className="flex items-center gap-3 text-sm uppercase tracking-widest text-soft"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
          <form className="flex flex-col gap-3" onSubmit={submit}>
            <Field label="Your trader name or Digital Tag">
              <input name="handle" required maxLength={40} autoComplete="username" placeholder="Maya or EVZ-XXXX-XXXX" className={inputClass} />
            </Field>
            <button type="submit" disabled={pending !== null} data-testid="signin-submit" className="evz-cta-live min-h-13 rounded-xl text-base font-bold">
              {pending === 'handle' ? 'Looking up your account…' : 'Sign In'}
            </button>
          </form>
        </>
      )}
      {error && <p role="alert" data-testid="signin-error" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
      {welcome && <p role="status" className="text-sm text-live">Welcome back, {welcome}.</p>}
      <p className="text-center text-sm text-soft">Verified accounts sign in with their passkey, so nobody else can take your Tag. Signing in never creates a new account.</p>
      <p className="text-center text-sm text-soft">
        New to Evenzo?{' '}
        <button type="button" onClick={() => go('signup')} className="inline-flex min-h-11 items-center px-2 font-semibold text-offer underline">Sign Up</button>
      </p>
    </div>
  )
}

function LegalLink() {
  const hub = useLegalHub()
  return (
    <button type="button" onClick={() => hub.open()} data-testid="onb-legal-link" className="mt-2 inline-flex min-h-11 items-center justify-center rounded-lg border border-live/60 px-4 text-sm font-semibold text-live">
      Read the Legal &amp; Trade Guidelines
    </button>
  )
}
