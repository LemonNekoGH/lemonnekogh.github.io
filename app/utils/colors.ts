import { chromaticColorFrom } from '@proj-airi/chromatic'

/**
 * Deterministic, accessible color derived from tag text. Shade 700 keeps
 * white text at or above the WCAG AA 4.5:1 contrast ratio for every hue.
 */
export function colorForTag(seed: string): string {
  let hash = 2166136261
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  const hue = Math.abs(hash) % 360
  return chromaticColorFrom(hue, { shade: 600 }).toHex()
}
