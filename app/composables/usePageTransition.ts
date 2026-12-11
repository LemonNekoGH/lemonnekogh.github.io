let coverPromise: Promise<void> | undefined
let resolveCover: (() => void) | undefined

export function usePageTransition() {
  const active = useState('page-transition-active', () => false)
  const leaving = useState('page-transition-leaving', () => false)
  const manual = useState('page-transition-manual', () => false)

  function begin(options: { manual?: boolean } = {}) {
    active.value = true
    leaving.value = false
    manual.value = options.manual ?? false
    coverPromise = new Promise((resolve) => {
      resolveCover = resolve
    })
  }

  function markCovered() {
    resolveCover?.()
    resolveCover = undefined
  }

  async function waitForCover() {
    await coverPromise
  }

  function finish() {
    if (!active.value || leaving.value) return
    leaving.value = true
  }

  function reset() {
    active.value = false
    leaving.value = false
    manual.value = false
    markCovered()
  }

  return { active, leaving, manual, begin, markCovered, waitForCover, finish, reset }
}
