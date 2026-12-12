'use client'

import { useEffect, useRef, useState } from 'react'
import { Camera, RefreshCw } from 'lucide-react'
import { send } from '@/lib/floor-client'

type Purpose = 'listing' | 'swap' | 'selfie' | 'toss' | 'avatar'

/**
 * Live in-app camera only — there is deliberately no file/gallery picker. A capture nonce is fetched when the camera
 * opens and must accompany the upload, so the server only accepts photos shot in this session.
 */
export function CameraCapture({
  purpose,
  label,
  onCaptured,
}: {
  purpose: Purpose
  label: string
  onCaptured: (id: string, preview: string) => void
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const nonceRef = useRef<string | null>(null)
  const [state, setState] = useState<'idle' | 'live' | 'uploading' | 'done'>('idle')
  const [error, setError] = useState<string | null>(null)
  const [preview, setPreview] = useState<string | null>(null)

  useEffect(() => () => streamRef.current?.getTracks().forEach((t) => t.stop()), [])

  // Attach the stream once the <video> is actually in the DOM (a requestAnimationFrame could fire before React committed it).
  useEffect(() => {
    if (state !== 'live') return
    const v = videoRef.current
    const stream = streamRef.current
    if (v && stream) {
      v.srcObject = stream
      void v.play().catch(() => null)
    }
  }, [state])

  async function open() {
    setError(null)
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('This browser cannot open the camera. Use your phone’s browser over https.')
      const [stream, nonce] = await Promise.all([
        navigator.mediaDevices.getUserMedia({ video: { facingMode: (purpose === 'selfie' || purpose === 'avatar') ? 'user' : 'environment', width: { ideal: 1280 } }, audio: false }),
        fetch(`/api/photos?purpose=${purpose}`, { cache: 'no-store' }).then(async (r) => {
          const d = await r.json()
          if (!r.ok) throw new Error(d.error ?? 'Could not start the camera')
          return d.nonce as string
        }),
      ])
      streamRef.current = stream
      nonceRef.current = nonce
      setState('live')
    } catch (e) {
      setError(e instanceof Error ? (e.name === 'NotAllowedError' ? 'Camera permission was blocked — allow the camera to continue.' : e.message) : 'Camera failed')
      setState('idle')
    }
  }

  async function snap() {
    const v = videoRef.current
    if (!v || !v.videoWidth) return
    const scale = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight))
    const c = document.createElement('canvas')
    c.width = Math.round(v.videoWidth * scale)
    c.height = Math.round(v.videoHeight * scale)
    c.getContext('2d')!.drawImage(v, 0, 0, c.width, c.height)
    const data = c.toDataURL('image/jpeg', 0.85)
    streamRef.current?.getTracks().forEach((t) => t.stop())
    setPreview(data)
    setState('uploading')
    try {
      const { id } = await send<{ id: string }>('/api/photos', 'POST', { purpose, nonce: nonceRef.current, data })
      setState('done')
      onCaptured(id, data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed')
      setState('idle')
      setPreview(null)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {state === 'live' && (
        <div className="relative overflow-hidden rounded-xl border border-live/50 bg-black">
          <video ref={videoRef} playsInline muted className="aspect-[4/3] w-full object-cover" />
          <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-1 font-mono text-[10px] text-live">LIVE CAMERA</span>
        </div>
      )}
      {preview && state !== 'live' && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="Your fresh photo" className="aspect-[4/3] w-full rounded-xl border border-border object-cover" />
      )}
      {state === 'live' ? (
        <button type="button" onClick={snap} className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-live font-semibold text-live-foreground">
          <Camera className="size-5" aria-hidden="true" /> Take the photo
        </button>
      ) : state === 'uploading' ? (
        <p className="text-sm text-muted-foreground">Sealing the photo…</p>
      ) : (
        <button type="button" onClick={open} className="flex min-h-12 items-center justify-center gap-2 rounded-lg border border-live/50 text-sm font-semibold text-live">
          {state === 'done' ? <RefreshCw className="size-4" aria-hidden="true" /> : <Camera className="size-5" aria-hidden="true" />}
          {state === 'done' ? 'Retake' : label}
        </button>
      )}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  )
}
