import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const ARTICLES_DIR = 'content/articles'
const TITLE_MAX_WIDTH_PX = 318
const TITLE_FONT_SIZE_PX = 20
const MAX_LINES = 2

const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u

function charWidth(char) {
  if (CJK.test(char)) return 1
  if (char === ' ') return 0.28
  if (/[A-Z]/.test(char)) return 0.66
  if (/[a-z]/.test(char)) return 0.52
  if (/[0-9]/.test(char)) return 0.55
  return 0.4
}

function tokenize(text) {
  const tokens = []
  let latin = ''

  for (const char of text) {
    if (CJK.test(char) || /\s/.test(char)) {
      if (latin) {
        tokens.push(latin)
        latin = ''
      }
      tokens.push(char)
    }
    else {
      latin += char
    }
  }

  if (latin) tokens.push(latin)
  return tokens
}

function countLines(title) {
  const maxUnits = TITLE_MAX_WIDTH_PX / TITLE_FONT_SIZE_PX
  let lines = 1
  let lineWidth = 0

  for (const token of tokenize(title)) {
    const width = [...token].reduce((sum, char) => sum + charWidth(char), 0)

    if (token === ' ') {
      lineWidth += width
      continue
    }

    if (lineWidth > 0 && lineWidth + width > maxUnits) {
      lines += 1
      lineWidth = 0
    }

    lineWidth += width
  }

  return lines
}

function articleFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return articleFiles(path)
    return entry.isFile() && entry.name.endsWith('.md') ? [path] : []
  })
}

const failures = []

for (const file of articleFiles(ARTICLES_DIR)) {
  const source = readFileSync(file, 'utf8')
  const frontmatter = source.match(/^---\n([\s\S]*?)\n---/)
  const title = frontmatter?.[1].match(/^title:\s*(.+)$/m)?.[1].trim()

  if (!title) continue

  const lines = countLines(title)

  if (lines > MAX_LINES) {
    failures.push({ file: relative(process.cwd(), file), title, lines })
  }
}

if (failures.length > 0) {
  console.error(`Titles must fit in ${MAX_LINES} lines at the iPhone 17 Pro card width (${TITLE_MAX_WIDTH_PX}px):`)
  for (const failure of failures) {
    console.error(`- ${failure.file} (${failure.lines} lines): ${failure.title}`)
  }
  process.exitCode = 1
}
