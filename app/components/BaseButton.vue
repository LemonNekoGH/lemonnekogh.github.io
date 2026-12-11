<script setup lang="ts">
type ButtonVariant = 'default' | 'ghost'
type ButtonSize = 'sm' | 'md'

const props = withDefaults(defineProps<{
  to?: string
  href?: string
  type?: 'button' | 'submit' | 'reset'
  variant?: ButtonVariant
  size?: ButtonSize
  disabled?: boolean
}>(), {
  type: 'button',
  variant: 'default',
  size: 'md',
  disabled: false,
})

const {
  progressClasses,
  handlePointerEnter,
  handlePointerLeave,
  handlePointerDown,
  handlePointerUp,
  handlePointerCancel,
  handleAnimationEnd,
} = useProgress()

const variantClasses: Record<ButtonVariant, string> = {
  default: 'border-ink bg-paper text-ink',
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

const classes = computed(() => [
  'button-noselect relative inline-flex items-center justify-center overflow-hidden border-2 border-solid p-0 font-bold no-underline group transition-colors duration-[var(--duration-base)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text disabled:cursor-not-allowed disabled:opacity-50',
  variantClasses[props.variant],
  sizeClasses[props.size],
  props.disabled ? 'pointer-events-none opacity-50' : '',
  progressClasses.value,
])

const labelClasses = computed(() => [
  'relative z-1 inline-flex h-full items-center justify-center gap-2 whitespace-nowrap',
  labelSizeClasses[props.size],
])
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
      class="progress-fill progress-fill-pink"
    />
    <span
      aria-hidden="true"
      class="progress-fill progress-fill-blue"
    />
    <span :class="labelClasses">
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
      class="progress-fill progress-fill-pink"
    />
    <span
      aria-hidden="true"
      class="progress-fill progress-fill-blue"
    />
    <span :class="labelClasses">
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
      class="progress-fill progress-fill-pink"
    />
    <span
      aria-hidden="true"
      class="progress-fill progress-fill-blue"
    />
    <span :class="labelClasses">
      <slot />
    </span>
  </button>
</template>
