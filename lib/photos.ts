// Fresh in-app camera photos: a short-lived capture nonce is issued when the camera opens, and the upload must carry it
// (single use, 3 minutes). Every photo gets a perceptual fingerprint (dHash + colour histogram) so the swap photo can be
// compared with the listing photo of the same item.
import { randomBytes, randomUUID } from 'node:crypto'
import sharp from 'sharp'

export type PhotoPurpose = 'listing' | 'swap' | 'selfie' | 'toss' | 'avatar'
const NONCE_MS = 3 * 60_000
const g = globalThis as unknown as { __evzNonces?: Map<string, { traderId: string; purpose: PhotoPurpose; at: number }> }
const nonces = (g.__evzNonces ??= new Map())

export function issueNonce(traderId: string, purpose: PhotoPurpose) {
  const now = Date.now()
  for (const [k, v] of nonces) if (now - v.at > NONCE_MS) nonces.delete(k)
  const nonce = randomBytes(18).toString('base64url')
  nonces.set(nonce, { traderId, purpose, at: now })
  return nonce
}

export function consumeNonce(nonce: unknown, traderId: string, purpose: PhotoPurpose) {
  if (typeof nonce !== 'string') return false
  const n = nonces.get(nonce)
  nonces.delete(nonce)
  return !!n && n.traderId === traderId && n.purpose === purpose && Date.now() - n.at <= NONCE_MS
}

export const LISTING_PHOTO_MESSAGE = 'Upload or take a real photo of your item to post this listing.'
const IMAGE_DATA_URL = /^data:image\/(jpeg|jpg|png|webp|gif|heic|heif);base64,/i
const BASE64_BODY = /^[A-Za-z0-9+/\s]+={0,2}\s*$/

/** True for a real image data URL (jpeg/png/webp/gif/heic/heif, base64) with enough data to be a photo — not an empty stub or placeholder. */
export function hasValidListingPhoto(dataUrl: unknown): dataUrl is string {
  if (typeof dataUrl !== 'string') return false
  const m = IMAGE_DATA_URL.exec(dataUrl)
  if (!m) return false
  const body = dataUrl.slice(m[0].length)
  if (body.length < 2700 || !BASE64_BODY.test(body)) return false
  return true
}

export interface Fingerprint { hash: string; hist: number[] }

export async function processPhoto(dataUrl: unknown, listing = false): Promise<{ id: string; jpeg: Buffer; fp: Fingerprint }> {
  if (listing && !hasValidListingPhoto(dataUrl)) throw new Error(LISTING_PHOTO_MESSAGE)
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) throw new Error('Take the photo with the in-app camera')
  const b64 = dataUrl.slice(dataUrl.indexOf(',') + 1)
  const input = Buffer.from(b64, 'base64')
  if (input.length < 2000) throw new Error(listing ? LISTING_PHOTO_MESSAGE : 'That photo came through empty — try again')
  if (input.length > 4_000_000) throw new Error('That photo is too large')
  const jpeg = await sharp(input).rotate().resize(960, 960, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 80 }).toBuffer().catch(() => {
    throw new Error(listing ? LISTING_PHOTO_MESSAGE : 'That file is not a readable photo')
  })
  const grey = await sharp(jpeg).greyscale().resize(9, 8, { fit: 'fill' }).raw().toBuffer()
  let bits = ''
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) bits += grey[y * 9 + x] > grey[y * 9 + x + 1] ? '1' : '0'
  const hash = BigInt('0b' + bits).toString(16).padStart(16, '0')
  const rgb = await sharp(jpeg).removeAlpha().resize(16, 16, { fit: 'fill' }).raw().toBuffer()
  const hist = new Array(64).fill(0)
  for (let i = 0; i < rgb.length; i += 3) hist[(rgb[i] >> 6) * 16 + (rgb[i + 1] >> 6) * 4 + (rgb[i + 2] >> 6)]++
  const total = rgb.length / 3
  // A flat, near-uniform frame (lens covered, black screen) is not a photo of anything.
  if (Math.max(...hist) / total > 0.97) throw new Error('The photo is blank — point the camera at the item')
  return { id: randomUUID(), jpeg, fp: { hash, hist: hist.map((n) => Math.round((n / total) * 1000) / 1000) } }
}

/** 0–100: how alike two photos are (structure + colour). */
export function similarity(a: Fingerprint, b: Fingerprint) {
  let x = BigInt('0x' + a.hash) ^ BigInt('0x' + b.hash)
  let ham = 0
  for (const ch of x.toString(2)) if (ch === '1') ham++
  const structure = Math.max(0, 1 - ham / 32)
  let inter = 0
  for (let i = 0; i < 64; i++) inter += Math.min(a.hist[i] ?? 0, b.hist[i] ?? 0)
  return Math.round(100 * (0.45 * structure + 0.55 * inter))
}
export const MATCH_THRESHOLD = 60
