import { chromaticColorFrom } from '@proj-airi/chromatic'

/**
 * Deterministic tag color derived from tag text. Shade 600 is an intentional
 * brand choice; it does not guarantee WCAG AA white-text contrast for every hue.
 */
export function colorForTag(seed: string): string {
  let hash = 2166136261
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  const hue = Math.abs(hash) % 360
  return chromaticColorFrom(hue, { shade: 500 }).toHex()
}
