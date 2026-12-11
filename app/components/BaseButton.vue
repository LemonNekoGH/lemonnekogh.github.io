<script setup lang="ts">
type ButtonVariant = 'primary' | 'secondary' | 'ghost'
type ButtonSize = 'sm' | 'md'
type Phase = 'idle' | 'pinkEntering' | 'pinkShown' | 'pinkLeaving' | 'pressed' | 'blueLeaving' | 'waiting'

const REPLAY_MS = 800

const phase = ref<Phase>('idle')
const hovered = ref(false)
const held = ref(false)
const pinkPendingOut = ref(false)
const pressedPinkOut = ref(false)

let phaseTimer: ReturnType<typeof setTimeout> | undefined

const props = withDefaults(defineProps<{
  to?: string
  href?: string
  type?: 'button' | 'submit' | 'reset'
  variant?: ButtonVariant
  size?: ButtonSize
  disabled?: boolean
}>(), {
  type: 'button',
  variant: 'secondary',
  size: 'md',
  disabled: false,
})

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'border-ink bg-accent text-ink',
  secondary: 'border-ink bg-paper text-ink',
  ghost: 'button-ghost border-transparent bg-paper text-ink',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-7 text-control-sm',
  md: 'h-9 text-control-md',
}

const labelSizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3',
  md: 'px-3.5',
}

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

const phaseClasses = computed(() => {
  switch (phase.value) {
    case 'pinkEntering':
    case 'pinkShown':
      return 'button-pink-in'
    case 'pinkLeaving':
      return 'button-pink-out'
    case 'pressed':
      return pressedPinkOut.value
        ? 'button-pink-out button-blue-in'
        : 'button-blue-in'
    case 'blueLeaving':
      return 'button-blue-out'
    default:
      return ''
  }
})

const classes = computed(() => [
  'button-noselect relative inline-flex items-center justify-center overflow-hidden border-2 border-solid p-0 font-bold no-underline group transition-colors duration-[var(--duration-base)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text disabled:cursor-not-allowed disabled:opacity-50',
  variantClasses[props.variant],
  sizeClasses[props.size],
  props.disabled ? 'pointer-events-none opacity-50' : '',
  phaseClasses.value,
])

const labelClasses = computed(() => [
  'relative z-1 inline-flex h-full items-center justify-center gap-2 whitespace-nowrap',
  labelSizeClasses[props.size],
])

const overlayClasses = computed(() => [
  'button-text-overlay absolute inset-0 inline-flex h-full items-center justify-center gap-2 whitespace-nowrap text-paper',
  labelSizeClasses[props.size],
])

const pinkTextClasses = computed(() => [
  ...overlayClasses.value,
  'button-text-pink z-2',
])

const blueTextClasses = computed(() => [
  ...overlayClasses.value,
  'button-text-blue z-3',
])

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
    event.animationName === 'button-progress-in'
    && target.classList.contains('button-fill-pink')
    && phase.value === 'pinkEntering'
  ) {
    if (pinkPendingOut.value) startPinkLeaving()
    else phase.value = 'pinkShown'
    return
  }

  if (
    event.animationName === 'button-progress-out'
    && target.classList.contains('button-fill-pink')
    && phase.value === 'pinkLeaving'
  ) {
    phase.value = 'idle'
    return
  }

  if (
    event.animationName === 'button-progress-out'
    && target.classList.contains('button-fill-blue')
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
</script>

<template>
  <NuxtLink
    v-if="to"
    :to="to"
    :class="classes"
    :aria-disabled="disabled || undefined"
    @pointerenter="handlePointerEnter"
    @pointerdown="handlePointerDown"
    @pointerup="handlePointerUp"
    @pointerleave="handlePointerLeave"
    @pointercancel="handlePointerCancel"
    @animationend="handleAnimationEnd"
  >
    <span
      aria-hidden="true"
      class="button-fill button-fill-pink"
    />
    <span
      aria-hidden="true"
      class="button-fill button-fill-blue"
    />
    <span :class="labelClasses">
      <slot />
    </span>
    <span
      aria-hidden="true"
      :class="pinkTextClasses"
    >
      <slot />
    </span>
    <span
      aria-hidden="true"
      :class="blueTextClasses"
    >
      <slot />
    </span>
  </NuxtLink>
  <a
    v-else-if="href"
    :href="href"
    :class="classes"
    :aria-disabled="disabled || undefined"
    @pointerenter="handlePointerEnter"
    @pointerdown="handlePointerDown"
    @pointerup="handlePointerUp"
    @pointerleave="handlePointerLeave"
    @pointercancel="handlePointerCancel"
    @animationend="handleAnimationEnd"
  >
    <span
      aria-hidden="true"
      class="button-fill button-fill-pink"
    />
    <span
      aria-hidden="true"
      class="button-fill button-fill-blue"
    />
    <span :class="labelClasses">
      <slot />
    </span>
    <span
      aria-hidden="true"
      :class="pinkTextClasses"
    >
      <slot />
    </span>
    <span
      aria-hidden="true"
      :class="blueTextClasses"
    >
      <slot />
    </span>
  </a>
  <button
    v-else
    :type="type"
    :disabled="disabled"
    :class="classes"
    @pointerenter="handlePointerEnter"
    @pointerdown="handlePointerDown"
    @pointerup="handlePointerUp"
    @pointerleave="handlePointerLeave"
    @pointercancel="handlePointerCancel"
    @animationend="handleAnimationEnd"
  >
    <span
      aria-hidden="true"
      class="button-fill button-fill-pink"
    />
    <span
      aria-hidden="true"
      class="button-fill button-fill-blue"
    />
    <span :class="labelClasses">
      <slot />
    </span>
    <span
      aria-hidden="true"
      :class="pinkTextClasses"
    >
      <slot />
    </span>
    <span
      aria-hidden="true"
      :class="blueTextClasses"
    >
      <slot />
    </span>
  </button>
</template>
