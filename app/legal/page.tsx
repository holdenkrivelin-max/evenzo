import type { Metadata } from 'next'
import { LegalHub } from '@/components/evenzo/legal-hub'

export const metadata: Metadata = {
  title: 'Legal & Trade Guidelines — Evenzo',
  description: 'Universal Evenzo trade rules, prohibited items and a legal & safety guideline for every category.',
}

export default function LegalPage() {
  return (
    <main className="mx-auto w-full max-w-lg overflow-x-hidden px-4 pb-12 pt-[max(1rem,env(safe-area-inset-top))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]">
      <LegalHub standalone />
    </main>
  )
}
