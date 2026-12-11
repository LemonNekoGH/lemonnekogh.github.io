type Phase = 'idle' | 'pinkEntering' | 'pinkShown' | 'pinkLeaving' | 'pressed' | 'blueLeaving' | 'waiting'

const REPLAY_MS = 800

export function useProgress() {
  const phase = ref<Phase>('idle')
  const hovered = ref(false)
  const held = ref(false)
  const pinkPendingOut = ref(false)
  const pressedPinkOut = ref(false)

  let phaseTimer: ReturnType<typeof setTimeout> | undefined

  function isPinkPhase() {
    return phase.value === 'pinkEntering'
      || phase.value === 'pinkShown'
      || phase.value === 'pinkLeaving'
  }

  function schedule(ms: number, callback: () => void) {
    clearTimeout(phaseTimer)
    phaseTimer = setTimeout(callback, ms)
  }

  function startPinkEntering() {
    clearTimeout(phaseTimer)
    pinkPendingOut.value = false
    pressedPinkOut.value = false
    phase.value = 'pinkEntering'
  }

  function startPinkLeaving() {
    clearTimeout(phaseTimer)
    pinkPendingOut.value = false
    phase.value = 'pinkLeaving'
  }

  function startPressed(fromPink: boolean) {
    clearTimeout(phaseTimer)
    pinkPendingOut.value = false
    pressedPinkOut.value = fromPink
    phase.value = 'pressed'
  }

  function startBlueLeaving() {
    if (phase.value !== 'pressed') return

    clearTimeout(phaseTimer)
    phase.value = 'blueLeaving'
  }

  function startWaiting() {
    clearTimeout(phaseTimer)
    phase.value = 'waiting'

    schedule(REPLAY_MS, () => {
      if (phase.value !== 'waiting') return
      if (hovered.value || held.value) startPinkEntering()
      else phase.value = 'idle'
    })
  }

  function handleRelease() {
    if (phase.value === 'pressed') {
      startBlueLeaving()
      return
    }

    if (phase.value === 'waiting') {
      phase.value = 'idle'
      return
    }

    if (phase.value === 'pinkShown') {
      startPinkLeaving()
      return
    }

    if (phase.value === 'pinkEntering') {
      pinkPendingOut.value = true
    }
  }

  const progressClasses = computed(() => {
    switch (phase.value) {
      case 'pinkEntering':
      case 'pinkShown':
        return 'progress-pink-in'
      case 'pinkLeaving':
        return 'progress-pink-out'
      case 'pressed':
        return pressedPinkOut.value
          ? 'progress-pink-out progress-blue-in'
          : 'progress-blue-in'
      case 'blueLeaving':
        return 'progress-blue-out'
      default:
        return ''
    }
  })

  function handlePointerEnter(event: PointerEvent) {
    if (event.pointerType === 'touch') return

    hovered.value = true

    if (held.value) {
      startPressed(isPinkPhase())
      return
    }

    if (phase.value === 'pinkEntering') {
      pinkPendingOut.value = false
      return
    }

    if (phase.value === 'pinkShown') return

    startPinkEntering()
  }

  function handlePointerLeave() {
    hovered.value = false

    switch (phase.value) {
      case 'pinkEntering':
        pinkPendingOut.value = true
        break
      case 'pinkShown':
        startPinkLeaving()
        break
      case 'pressed':
        startBlueLeaving()
        break
      case 'waiting':
        if (!held.value) phase.value = 'idle'
        break
    }
  }

  function handlePointerDown() {
    held.value = true

    if (phase.value !== 'pressed') startPressed(isPinkPhase())
  }

  function handlePointerUp() {
    if (!held.value) return

    held.value = false
    handleRelease()
  }

  function handlePointerCancel() {
    held.value = false
    handleRelease()
  }

  function handleAnimationEnd(event: AnimationEvent) {
    const target = event.target as HTMLElement

    if (
      event.animationName === 'progress-in'
      && target.classList.contains('progress-fill-pink')
      && phase.value === 'pinkEntering'
    ) {
      if (pinkPendingOut.value) startPinkLeaving()
      else phase.value = 'pinkShown'
      return
    }

    if (
      event.animationName === 'progress-out'
      && target.classList.contains('progress-fill-pink')
      && phase.value === 'pinkLeaving'
    ) {
      phase.value = 'idle'
      return
    }

    if (
      event.animationName === 'progress-out'
      && target.classList.contains('progress-fill-blue')
      && phase.value === 'blueLeaving'
    ) {
      if (hovered.value || held.value) startWaiting()
      else phase.value = 'idle'
    }
  }

  function handleGlobalPointerUp() {
    if (!held.value) return

    held.value = false
    handleRelease()
  }

  onMounted(() => {
    window.addEventListener('pointerup', handleGlobalPointerUp)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('pointerup', handleGlobalPointerUp)
    clearTimeout(phaseTimer)
  })

  return {
    progressClasses,
    handlePointerEnter,
    handlePointerLeave,
    handlePointerDown,
    handlePointerUp,
    handlePointerCancel,
    handleAnimationEnd,
  }
}
