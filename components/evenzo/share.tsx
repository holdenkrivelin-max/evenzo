'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Copy, Download, Link2, Mail, MessageSquare, Share2, X } from 'lucide-react'
import { makeShare, SHARE_LINE, type ShareKind, type ShareSpec } from '@/lib/share'
import { cn } from '@/lib/utils'

const btn = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 text-sm font-semibold text-foreground'

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number, maxLines: number) {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let cur = ''
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w
    if (cur && ctx.measureText(t).width > max) { lines.push(cur); cur = w } else cur = t
  }
  if (cur) lines.push(cur)
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines)
    kept[maxLines - 1] = kept[maxLines - 1].replace(/\s*\S*$/, '') + '…'
    return kept
  }
  return lines
}

/** Branded Evenzo share card, drawn on a canvas — zero external calls. */
function drawCard(canvas: HTMLCanvasElement, spec: ShareSpec, url: string) {
  const W = 1080, H = 1080
  canvas.width = W
  canvas.height = H
  const c = canvas.getContext('2d')
  if (!c) return
  const font = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'
  c.fillStyle = '#0B1226'
  c.fillRect(0, 0, W, H)
  const g = c.createRadialGradient(W, 0, 40, W, 0, 760)
  g.addColorStop(0, 'rgba(255,106,82,0.38)')
  g.addColorStop(1, 'rgba(255,106,82,0)')
  c.fillStyle = g
  c.fillRect(0, 0, W, H)
  c.fillStyle = '#10C79A'
  c.fillRect(0, H - 18, W * 0.5, 18)
  c.fillStyle = '#FFC53D'
  c.fillRect(W * 0.5, H - 18, W * 0.5, 18)
  // brand
  c.fillStyle = '#FF6A52'
  c.beginPath(); c.arc(116, 120, 44, 0, Math.PI * 2); c.fill()
  c.fillStyle = '#0B1226'; c.font = '700 54px ' + font; c.textAlign = 'center'; c.textBaseline = 'middle'
  c.fillText('E', 116, 123)
  c.textAlign = 'left'; c.fillStyle = '#F7F9FF'; c.font = '700 56px ' + font
  c.fillText('Evenzo', 184, 122)
  // kicker + title
  c.textBaseline = 'alphabetic'
  c.fillStyle = '#FFC53D'; c.font = '700 38px ' + font
  c.fillText(spec.card.kicker, 80, 330)
  c.fillStyle = '#F7F9FF'; c.font = '800 84px ' + font
  const lines = wrap(c, spec.card.title, W - 160, 4)
  lines.forEach((l, i) => c.fillText(l, 80, 440 + i * 100))
  // trade-only chip
  c.fillStyle = 'rgba(16,199,154,0.16)'
  const y = 800
  c.beginPath(); c.roundRect(80, y, W - 160, 96, 48); c.fill()
  c.strokeStyle = '#10C79A'; c.lineWidth = 3; c.stroke()
  c.fillStyle = '#10C79A'; c.font = '700 46px ' + font; c.textAlign = 'center'; c.textBaseline = 'middle'
  c.fillText(SHARE_LINE, W / 2, y + 50)
  // link
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'
  c.fillStyle = '#F7F9FF'; c.font = '600 34px ' + font
  const short = url.replace(/^https?:\/\//, '')
  c.fillText(wrap(c, short, W - 160, 1)[0], 80, 970)
}

const toBlob = (canvas: HTMLCanvasElement) => new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'))

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      ta.remove()
      return ok
    } catch {
      return false
    }
  }
}

export function ShareSheet({ spec, onClose }: { spec: ShareSpec; onClose: () => void }) {
  const url = (typeof window !== 'undefined' ? window.location.origin : '') + spec.path
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [msg, setMsg] = useState('')
  const flash = useCallback((m: string) => { setMsg(m); window.setTimeout(() => setMsg(''), 2200) }, [])
  useEffect(() => { if (canvasRef.current) drawCard(canvasRef.current, spec, url) }, [spec, url])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose() } }
    window.addEventListener('keydown', onKey, true)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey, true); document.body.style.overflow = prev }
  }, [onClose])

  const body = spec.text + ' ' + url
  const links = [
    { id: 'x', label: 'Share to X', href: 'https://x.com/intent/tweet?text=' + encodeURIComponent(spec.text) + '&url=' + encodeURIComponent(url), ext: true },
    { id: 'sms', label: 'Text / SMS', href: 'sms:?&body=' + encodeURIComponent(body) },
    { id: 'whatsapp', label: 'WhatsApp', href: 'https://wa.me/?text=' + encodeURIComponent(body), ext: true },
    { id: 'email', label: 'Email', href: 'mailto:?subject=' + encodeURIComponent(spec.title) + '&body=' + encodeURIComponent(body) },
  ]
  async function copyCard() {
    const blob = canvasRef.current && (await toBlob(canvasRef.current))
    try {
      if (!blob || !navigator.clipboard || typeof ClipboardItem === 'undefined') throw new Error('no image clipboard')
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      flash('Card copied!')
    } catch {
      await saveCard()
    }
  }
  async function saveCard() {
    const blob = canvasRef.current && (await toBlob(canvasRef.current))
    if (!blob) return flash('Could not make the card')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'evenzo-share-card.png'
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.setTimeout(() => URL.revokeObjectURL(a.href), 4000)
    flash('Card saved!')
  }

  return createPortal(
    <div className="fixed inset-0 z-[90] flex overflow-hidden" role="dialog" aria-modal="true" aria-label="Share" data-testid="share-sheet" onClick={(e) => e.stopPropagation()}>
      <button type="button" aria-label="Close share sheet" className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative mx-auto mt-auto flex max-h-[92dvh] w-full max-w-lg animate-in flex-col overflow-hidden rounded-t-2xl border border-border bg-card text-card-foreground shadow-2xl slide-in-from-bottom sm:my-auto sm:rounded-2xl">
        <header className="flex items-center justify-between gap-2 border-b border-border py-2 pl-4 pr-2">
          <h2 className="min-w-0 truncate text-base font-semibold">Share · <span className="text-offer">{spec.card.title}</span></h2>
          <button type="button" onClick={onClose} aria-label="Close" data-testid="share-close" className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary">
            <X className="size-5" aria-hidden="true" />
          </button>
        </header>
        <div className="flex min-h-0 flex-col gap-3 overflow-y-auto overscroll-contain p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <canvas ref={canvasRef} data-testid="share-card" role="img" aria-label={'Evenzo share card: ' + spec.card.title} className="aspect-square w-full max-w-72 self-center rounded-xl border border-border" />
          <p data-testid="share-url" className="break-all rounded-lg bg-surface p-3 font-mono text-sm text-soft">{url}</p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" data-testid="share-copy-link" onClick={async () => flash((await copyText(url)) ? 'Copied!' : 'Press and hold the link to copy')} className={cn(btn, 'col-span-2 border-live bg-live text-live-foreground')}>
              <Link2 className="size-4" aria-hidden="true" /> Copy Link
            </button>
            {links.map((l) => (
              <a key={l.id} data-testid={'share-' + l.id} href={l.href} {...(l.ext ? { target: '_blank', rel: 'noreferrer' } : {})} className={btn}>
                {l.id === 'sms' ? <MessageSquare className="size-4" aria-hidden="true" /> : l.id === 'email' ? <Mail className="size-4" aria-hidden="true" /> : <Share2 className="size-4" aria-hidden="true" />} {l.label}
              </a>
            ))}
            <button type="button" data-testid="share-copy-card" onClick={copyCard} className={btn}><Copy className="size-4" aria-hidden="true" /> Copy Share Card</button>
            <button type="button" data-testid="share-save-card" onClick={saveCard} className={btn}><Download className="size-4" aria-hidden="true" /> Save Share Card</button>
          </div>
          <p role="status" aria-live="polite" data-testid="share-status" className={cn('min-h-6 text-center text-sm font-semibold text-live', !msg && 'invisible')}>{msg || '—'}</p>
        </div>
      </div>
    </div>,
    document.body,
  )
}

/** One-tap Share: the native share sheet when the device has one, otherwise the Evenzo Share Sheet. */
export function ShareButton({
  kind, id, name, micro, by, noun, mode, label, className, solid, testid, stop,
}: {
  kind: ShareKind
  id: string
  name: string
  micro?: string
  by?: string
  noun?: string
  mode?: 'floor' | 'profile'
  label: string
  className?: string
  solid?: boolean
  testid?: string
  stop?: boolean
}) {
  const [open, setOpen] = useState(false)
  const spec = makeShare(kind, { id, micro, name, by, noun, mode })
  const close = useCallback(() => setOpen(false), [])
  async function go(e: React.MouseEvent) {
    if (stop) { e.stopPropagation(); e.preventDefault() }
    const url = window.location.origin + spec.path
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: spec.title, text: spec.text, url })
        return
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return
      }
    }
    setOpen(true)
  }
  return (
    <>
      <button
        type="button"
        data-testid={testid ?? 'share-button'}
        data-share-kind={kind}
        data-share-path={spec.path}
        onClick={go}
        className={cn('inline-flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-semibold', solid ? 'bg-offer text-offer-foreground' : 'border border-offer/60 text-offer', className)}
      >
        <Share2 className="size-4 shrink-0" aria-hidden="true" /> {label}
      </button>
      {open && <ShareSheet spec={spec} onClose={close} />}
    </>
  )
}
