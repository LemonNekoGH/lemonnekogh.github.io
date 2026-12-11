export function usePageTransition() {
  const active = useState('page-transition-active', () => false)
  const leaving = useState('page-transition-leaving', () => false)

  function begin() {
    active.value = true
    leaving.value = false
  }

  function finish() {
    if (!active.value || leaving.value) return
    leaving.value = true
  }

  function reset() {
    active.value = false
    leaving.value = false
  }

  return { active, leaving, begin, finish, reset }
}
