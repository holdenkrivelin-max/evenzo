// Fast client-side photo check: resolution, lighting and clarity read from the real image pixels (canvas). Nothing is uploaded.
export type Level = 'good' | 'ok' | 'low'
export interface PhotoRead {
  width: number
  height: number
  resolution: { level: Level; text: string }
  lighting: { level: Level; text: string; mean: number }
  clarity: { level: Level; text: string; score: number }
  tips: string[]
}

/** Pure scoring from a grayscale buffer (so it can be tested without a browser). */
export function scoreGray(gray: Uint8ClampedArray | number[], w: number, h: number, fullW: number, fullH: number): PhotoRead {
  let sum = 0
  for (let i = 0; i < gray.length; i++) sum += gray[i]
  const mean = sum / Math.max(1, gray.length)
  // Variance of the Laplacian = sharpness (low = soft or blurry).
  let n = 0
  let ls = 0
  let lss = 0
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x
      const l = 4 * gray[i] - gray[i - 1] - gray[i + 1] - gray[i - w] - gray[i + w]
      ls += l
      lss += l * l
      n++
    }
  }
  const lm = n ? ls / n : 0
  const lap = n ? lss / n - lm * lm : 0
  const longSide = Math.max(fullW, fullH)
  const shortSide = Math.min(fullW, fullH)
  const resolution: PhotoRead['resolution'] =
    shortSide >= 720 || longSide >= 1200 ? { level: 'good', text: fullW + '×' + fullH + ' px — plenty of detail' } : longSide >= 640 ? { level: 'ok', text: fullW + '×' + fullH + ' px — usable, a closer shot shows more' } : { level: 'low', text: fullW + '×' + fullH + ' px — small; retake closer or in higher quality' }
  const m = Math.round(mean)
  const lighting: PhotoRead['lighting'] = mean < 60 ? { level: 'low', mean: m, text: 'Dark (brightness ' + m + '/255) — move to window or daylight light' } : mean > 210 ? { level: 'low', mean: m, text: 'Washed out (brightness ' + m + '/255) — step out of direct glare' } : mean < 85 || mean > 190 ? { level: 'ok', mean: m, text: 'Workable lighting (brightness ' + m + '/255)' } : { level: 'good', mean: m, text: 'Even, well lit (brightness ' + m + '/255)' }
  const score = Math.round(lap)
  const clarity: PhotoRead['clarity'] = lap < 25 ? { level: 'low', score, text: 'Soft or blurry (sharpness ' + score + ') — hold steady and tap to focus' } : lap < 70 ? { level: 'ok', score, text: 'Fairly sharp (sharpness ' + score + ')' } : { level: 'good', score, text: 'Crisp detail (sharpness ' + score + ')' }
  const tips: string[] = []
  if (resolution.level === 'low') tips.push('Take it closer so labels, stitching and hardware are readable.')
  if (lighting.level === 'low') tips.push(mean < 60 ? 'Add light — dark photos hide scratches and wear that a partner will find at the swap.' : 'Reduce glare so colors and finish read true.')
  if (clarity.level === 'low') tips.push('A sharper photo lets the other trader see real condition and closes swaps faster.')
  return { width: fullW, height: fullH, resolution, lighting, clarity, tips }
}

/** Reads the actual image (data URL or object URL) on a canvas. Resolves null if it cannot be decoded. */
export async function analyzePhoto(src: string): Promise<PhotoRead | null> {
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image()
      i.onload = () => resolve(i)
      i.onerror = () => reject(new Error('decode'))
      i.src = src
    })
    const fw = img.naturalWidth
    const fh = img.naturalHeight
    if (!fw || !fh) return null
    const scale = Math.min(1, 320 / Math.max(fw, fh))
    const w = Math.max(3, Math.round(fw * scale))
    const h = Math.max(3, Math.round(fh * scale))
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const ctx = c.getContext('2d', { willReadFrequently: true })
    if (!ctx) return null
    ctx.drawImage(img, 0, 0, w, h)
    const px = ctx.getImageData(0, 0, w, h).data
    const gray = new Uint8ClampedArray(w * h)
    for (let i = 0, j = 0; i < px.length; i += 4, j++) gray[j] = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]
    return scoreGray(gray, w, h, fw, fh)
  } catch {
    return null
  }
}
