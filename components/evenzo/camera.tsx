'use client'

import { useEffect, useRef, useState } from 'react'
import { Camera, ImagePlus, RefreshCw } from 'lucide-react'
import { send } from '@/lib/floor-client'

type Purpose = 'listing' | 'swap' | 'selfie' | 'toss' | 'avatar'

/** Shrink any picked image to a light JPEG (max 1600px) so uploads stay fast. */
async function compressImage(file: File): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image()
      i.onload = () => resolve(i)
      i.onerror = () => reject(new Error('That file could not be read as a photo — pick a JPG, PNG, WebP or HEIC image.'))
      i.src = url
    })
    const w = img.naturalWidth
    const h = img.naturalHeight
    if (!w || !h) throw new Error('That file could not be read as a photo.')
    const scale = Math.min(1, 1600 / Math.max(w, h))
    const c = document.createElement('canvas')
    c.width = Math.round(w * scale)
    c.height = Math.round(h * scale)
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    return c.toDataURL('image/jpeg', 0.85)
  } finally {
    URL.revokeObjectURL(url)
  }
}

/**
 * Item photos: take one with the live in-app camera, or (for listings) upload one from the device. A capture nonce is
 * fetched for each photo and must accompany the upload. Handoff / selfie / profile photos are camera-only.
 */
export function CameraCapture({
  purpose,
  label,
  onCaptured,
  required = false,
  missing = false,
}: {
  purpose: Purpose
  label: string
  onCaptured: (id: string, preview: string) => void
  /** Shows "Item photo (required)" and the Upload photo option. */
  required?: boolean
  /** Show the inline "add a photo" prompt (set when someone tries to post without one). */
  missing?: boolean
}) {
  const allowUpload = purpose === 'listing' || purpose === 'toss'
  const videoRef = useRef<HTMLVideoElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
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
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('This browser cannot open the camera. Use your phone’s browser over https' + (allowUpload ? ', or upload a photo instead.' : '.'))
      const [stream, nonce] = await Promise.all([
        navigator.mediaDevices.getUserMedia({ video: { facingMode: (purpose === 'selfie' || purpose === 'avatar') ? 'user' : 'environment', width: { ideal: 1280 } }, audio: false }),
        fetchNonce(),
      ])
      streamRef.current = stream
      nonceRef.current = nonce
      setState('live')
    } catch (e) {
      setError(e instanceof Error ? (e.name === 'NotAllowedError' ? 'Camera permission was blocked — allow the camera' + (allowUpload ? ' or upload a photo instead.' : ' to continue.') : e.message) : 'Camera failed')
      setState(preview ? 'done' : 'idle')
    }
  }

  async function fetchNonce() {
    const r = await fetch('/api/photos?purpose=' + purpose, { cache: 'no-store' })
    const d = await r.json()
    if (!r.ok) throw new Error(d.error ?? 'Could not start the camera')
    return d.nonce as string
  }

  async function submitPhoto(data: string) {
    const prev = preview
    setPreview(data)
    setState('uploading')
    try {
      const nonce = nonceRef.current ?? (await fetchNonce())
      nonceRef.current = null
      const { id } = await send<{ id: string }>('/api/photos', 'POST', { purpose, nonce, data })
      setState('done')
      onCaptured(id, data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed')
      setPreview(prev)
      setState(prev ? 'done' : 'idle')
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
    await submitPhoto(data)
  }

  async function onFile(file: File | undefined) {
    if (!file) return
    setError(null)
    if (!file.type.startsWith('image/') && !/\.(jpe?g|png|webp|gif|heic|heif)$/i.test(file.name)) return setError('Pick a photo — JPG, PNG, WebP or HEIC.')
    try {
      streamRef.current?.getTracks().forEach((t) => t.stop())
      nonceRef.current = null
      await submitPhoto(await compressImage(file))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'That photo could not be added')
      setState(preview ? 'done' : 'idle')
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const btn = 'flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg border border-live/50 px-3 text-sm font-semibold text-live'
  return (
    <div className="flex flex-col gap-2">
      {required && (
        <span className="text-sm font-medium">
          Item photo <span className="text-primary">(required)</span>
        </span>
      )}
      {state === 'live' && (
        <div className="relative overflow-hidden rounded-xl border border-live/50 bg-black">
          <video ref={videoRef} playsInline muted className="aspect-[4/3] w-full object-cover" />
          <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-1 font-mono text-xs text-live">LIVE CAMERA</span>
        </div>
      )}
      {preview && state !== 'live' && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="Your item photo preview" data-testid="photo-preview" className="aspect-[4/3] w-full rounded-xl border border-border object-cover" />
      )}
      {state === 'live' ? (
        <button type="button" onClick={snap} className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-live font-semibold text-live-foreground">
          <Camera className="size-5" aria-hidden="true" /> Take the photo
        </button>
      ) : state === 'uploading' ? (
        <p className="text-sm text-muted-foreground">Sealing the photo…</p>
      ) : (
        <div className="flex gap-2">
          <button type="button" onClick={open} className={btn}>
            {state === 'done' ? <RefreshCw className="size-4" aria-hidden="true" /> : <Camera className="size-5" aria-hidden="true" />}
            {state === 'done' ? 'Retake' : label}
          </button>
          {allowUpload && (
            <button type="button" onClick={() => fileRef.current?.click()} className={btn}>
              <ImagePlus className="size-5" aria-hidden="true" /> {state === 'done' ? 'Change photo' : 'Upload photo'}
            </button>
          )}
        </div>
      )}
      {allowUpload && <input ref={fileRef} type="file" accept="image/*" data-testid="photo-file" className="sr-only" tabIndex={-1} aria-label="Upload item photo" onChange={(e) => void onFile(e.target.files?.[0])} />}
      {missing && !preview && <p role="alert" className="text-sm text-destructive">Add a photo of your item before posting.</p>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  )
}
