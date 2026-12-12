'use client'

import { useState } from 'react'
import { SendHorizontal } from 'lucide-react'
import { send } from '@/lib/floor-client'
import { inputClass } from './bits'

const PROMPTS = [
  'What is trading most this week?',
  'How are lamps moving today?',
  'Who is trading furniture right now?',
  'What pairs with a vintage armchair?',
]

type Turn = { q: string; a: string | null; error?: boolean }

export function AskView() {
  const [question, setQuestion] = useState('')
  const [turns, setTurns] = useState<Turn[]>([])
  const pending = turns.some((t) => t.a === null && !t.error)

  async function ask(q: string) {
    const text = q.trim()
    if (!text || pending) return
    setQuestion('')
    setTurns((t) => [{ q: text, a: null }, ...t])
    try {
      const { answer } = await send<{ answer: string }>('/api/ask', 'POST', { question: text })
      setTurns((t) => t.map((x, i) => (i === 0 ? { ...x, a: answer } : x)))
    } catch (e) {
      setTurns((t) => t.map((x, i) => (i === 0 ? { ...x, a: e instanceof Error ? e.message : 'No answer', error: true } : x)))
    }
  }

  return (
    <div className="flex flex-col gap-4 py-4">
      <div className="flex flex-col gap-1 px-4">
        <h2 className="text-lg font-semibold">Ask Beck &amp; Becka</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Beck reads the numbers, Becka finds the matches. Every answer is read from the live floor — where there is no read yet, they
          say so.
        </p>
      </div>
      <form
        className="flex gap-2 px-4"
        onSubmit={(e) => {
          e.preventDefault()
          ask(question)
        }}
      >
        <label className="flex-1">
          <span className="sr-only">Your question</span>
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.nativeEvent.isComposing || e.keyCode === 229)) e.preventDefault()
            }}
            maxLength={500}
            placeholder="Ask about any item or category"
            className={inputClass}
          />
        </label>
        <button type="submit" disabled={pending || !question.trim()} aria-label="Ask" className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-live text-live-foreground disabled:opacity-50">
          <SendHorizontal className="size-5" aria-hidden="true" />
        </button>
      </form>
      {turns.length === 0 && (
        <div className="flex flex-wrap gap-2 px-4">
          {PROMPTS.map((p) => (
            <button key={p} type="button" onClick={() => ask(p)} className="min-h-11 rounded-full border border-border px-4 text-left text-sm text-muted-foreground">
              {p}
            </button>
          ))}
        </div>
      )}
      <ol className="flex flex-col gap-3 px-4" aria-live="polite">
        {turns.map((t, i) => (
          <li key={turns.length - i} className="flex flex-col gap-2 rounded-xl bg-card p-4">
            <p className="text-sm font-medium">{t.q}</p>
            <p className={t.error ? 'text-sm text-destructive' : 'whitespace-pre-line text-sm leading-relaxed text-muted-foreground'}>
              {t.a ?? 'Reading the floor…'}
            </p>
          </li>
        ))}
      </ol>
    </div>
  )
}
