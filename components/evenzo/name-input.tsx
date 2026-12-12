'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { inputClass } from './bits'
import { cn } from '@/lib/utils'

/**
 * A name field that never reformats what is typed. The value is stored verbatim (spaces included) while typing;
 * trimming only happens on submit. The spacebar is also inserted explicitly at the caret, so no ancestor key
 * handler, keyboard or webview can swallow it and turn "Colette Two" into "ColetteTwo".
 */
export function NameInput({ name, required, minLength, maxLength, placeholder, testid, defaultValue = '', className, autoComplete = 'off' }: {
  name: string
  required?: boolean
  minLength?: number
  maxLength: number
  placeholder?: string
  testid?: string
  defaultValue?: string
  className?: string
  autoComplete?: string
}) {
  const [value, setValue] = useState(defaultValue)
  const ref = useRef<HTMLInputElement>(null)
  const caret = useRef<number | null>(null)
  useLayoutEffect(() => {
    if (caret.current !== null && ref.current && document.activeElement === ref.current) {
      ref.current.setSelectionRange(caret.current, caret.current)
    }
    caret.current = null
  })
  return (
    <input
      ref={ref}
      name={name}
      value={value}
      required={required}
      minLength={minLength}
      maxLength={maxLength}
      autoComplete={autoComplete}
      autoCapitalize="words"
      autoCorrect="off"
      spellCheck={false}
      data-testid={testid}
      placeholder={placeholder}
      className={cn(inputClass, className)}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={(e) => {
        if (e.key !== ' ' || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return
        e.preventDefault()
        e.stopPropagation()
        const el = e.currentTarget
        const s = el.selectionStart ?? value.length
        const t = el.selectionEnd ?? value.length
        const next = value.slice(0, s) + ' ' + value.slice(t)
        if (next.length > maxLength) return
        caret.current = s + 1
        setValue(next)
      }}
    />
  )
}
