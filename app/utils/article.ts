import { truncateText } from '~/utils/text'

type MinimarkNode = string | number | null | undefined | MinimarkNode[] | {
  type?: string
  value?: MinimarkNode
}

function minimarkText(node: MinimarkNode): string {
  if (typeof node === 'string') return node
  if (Array.isArray(node)) {
    const [tag, , ...children] = node
    if (tag === 'pre' || tag === 'code' || tag === 'style') return ''
    return children.map(minimarkText).join(' ')
  }
  if (node && typeof node === 'object' && 'value' in node) {
    return minimarkText(node.value)
  }
  return ''
}

export function articleExcerpt(
  article: { description?: string, body?: unknown, excerpt?: unknown },
  maxCharacters: number,
): string {
  const description = article.description?.trim()
  if (description) return truncateText(description, maxCharacters)

  const text = minimarkText(article.excerpt as MinimarkNode)
    || minimarkText(article.body as MinimarkNode)

  return truncateText(text, maxCharacters)
}
