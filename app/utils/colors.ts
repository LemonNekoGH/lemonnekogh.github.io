import { TinyColor } from '@ctrl/tinycolor'

/**
 * Deterministic balanced-brightness color derived from tag text so SSR and
 * client hydration always match without flickering.
 */
export function colorForTag(seed: string): string {
  let hash = 2166136261
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  const hue = Math.abs(hash) % 360
  const sat = 52 + (Math.abs(hash >> 8) % 24)
  let light = 46
  let color = new TinyColor({ h: hue, s: sat, l: light })
  let guard = 0
  while ((color.getBrightness() < 114 || color.getBrightness() > 144) && guard < 30) {
    light += color.getBrightness() < 114 ? 2 : -2
    color = new TinyColor({ h: hue, s: sat, l: light })
    guard++
  }
  return color.toHexString()
}

export function formatDateTime(timestamp: number): string {
  const d = new Date(timestamp)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()} 年 ${pad(d.getMonth() + 1)} 月 ${d.getDate()} 日 ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

export function formatYearMonth(timestamp: number): string {
  const d = new Date(timestamp)
  if (Number.isNaN(d.getTime())) return ''
  return `${d.getFullYear()} 年 ${d.getMonth() + 1} 月`
}
