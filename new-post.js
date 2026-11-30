// Usage:
// pnpm new <post-name>
import { appendFile } from 'node:fs/promises'

async function main() {
  if (process.argv.length < 3) {
    console.log('Usage: pnpm new <post-name>')
    return
  }
  const arg = process.argv[2]
  await appendFile(`./content/articles/${arg}.md`, `---
title: ${arg}
createTime: ${Date.now()}
---
`)
  console.log(`created ./content/articles/${arg}.md`)
}

main()
