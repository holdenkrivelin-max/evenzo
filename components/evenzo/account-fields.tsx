'use client'

import { useState } from 'react'
import { Store, User } from 'lucide-react'
import { BUSINESS_KIND_IDS, INDIVIDUAL_KIND_IDS, accountTypeOf, getTraderKind, type AccountType } from '@/lib/catalog'
import { cn } from '@/lib/utils'
import { Field, inputClass } from './bits'
import { NameInput } from './name-input'

/** Individual vs Business / Showroom toggle, kind picker, and (for Business) Business Name + What We Trade. Posts kind, businessName, businessFocus via the surrounding form. */
export function AccountFields({ initialKind, initialBusinessName = '', initialBusinessFocus = '' }: { initialKind?: string; initialBusinessName?: string; initialBusinessFocus?: string }) {
  const startType: AccountType = accountTypeOf(initialKind)
  const [type, setType] = useState<AccountType>(startType)
  const ids: readonly string[] = type === 'business' ? BUSINESS_KIND_IDS : INDIVIDUAL_KIND_IDS
  const firstId = ids[0]
  const [kinds, setKinds] = useState<Record<AccountType, string>>({
    individual: startType === 'individual' && initialKind ? initialKind : 'individual',
    business: startType === 'business' && initialKind ? initialKind : 'local-business',
  })
  const kind = kinds[type]
  const options = ids.includes(kind) ? ids : [kind, ...ids]
  return (
    <div className="flex flex-col gap-4" data-testid="account-fields">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">I am joining as</span>
        <div role="radiogroup" aria-label="Account type" className="grid grid-cols-2 gap-2">
          {([
            ['individual', 'Individual', User],
            ['business', 'Business / Showroom', Store],
          ] as const).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={type === id}
              data-testid={'account-type-' + id}
              onClick={() => setType(id)}
              className={cn('flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 px-2 text-sm font-bold leading-tight', type === id ? 'border-value bg-value text-[#0B1226]' : 'border-border bg-card text-foreground')}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" /> {label}
            </button>
          ))}
        </div>
      </div>
      <Field label={type === 'business' ? 'Business / Showroom type' : 'You are trading as'}>
        <select name="kind" value={kind || firstId} onChange={(e) => setKinds((k) => ({ ...k, [type]: e.target.value }))} data-testid="account-kind" className={inputClass}>
          {options.map((id) => (
            <option key={id} value={id}>{getTraderKind(id)?.name ?? id}</option>
          ))}
        </select>
      </Field>
      {type === 'business' && (
        <>
          <Field label="Business Name">
            <NameInput name="businessName" required minLength={2} maxLength={60} defaultValue={initialBusinessName} placeholder="Astoria Vintage Showroom" testid="business-name" />
          </Field>
          <Field label="What We Trade">
            <input name="businessFocus" maxLength={120} defaultValue={initialBusinessFocus} placeholder="Outerwear, sneakers & collectibles" data-testid="business-focus" className={inputClass} />
          </Field>
          <p className="text-sm leading-relaxed text-soft">Every item your business lists still needs a real photo and its story, just like individuals.</p>
        </>
      )}
    </div>
  )
}
