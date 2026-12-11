export function truncateText(text: string, maxCharacters: number): string {
  const normalized = text.replace(/\s+/g, ' ').trim()
  const characters = [...normalized]

  if (characters.length <= maxCharacters) return normalized

  return `${characters.slice(0, maxCharacters).join('')}…`
}
