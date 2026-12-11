<script setup lang="ts">
type ButtonVariant = 'primary' | 'secondary' | 'ghost'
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
  variant: 'secondary',
  size: 'md',
  disabled: false,
})

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'border-ink text-on-accent hover:text-on-ink active:text-on-ink',
  secondary: 'border-ink text-ink hover:text-on-ink active:text-on-ink',
  ghost: 'border-transparent text-ink hover:border-ink hover:text-on-ink active:text-on-ink',
}

const variantFaceClasses: Record<ButtonVariant, string> = {
  primary: 'bg-accent group-hover:bg-ink group-active:bg-ink',
  secondary: 'bg-paper group-hover:bg-ink group-active:bg-ink',
  ghost: 'bg-transparent group-hover:bg-ink group-active:bg-ink',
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
  'button-noselect relative inline-flex items-center justify-center border-2 border-solid p-0 font-bold no-underline group transition-colors duration-[var(--duration-base)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text disabled:cursor-not-allowed disabled:opacity-50',
  variantClasses[props.variant],
  sizeClasses[props.size],
  props.disabled ? 'pointer-events-none opacity-50' : '',
])

const faceClasses = computed(() => [
  'pointer-events-none absolute inset-0 transition-[top,right,bottom,left,background-color] duration-[var(--duration-base)] group-active:inset-[var(--button-press-inset)]',
  variantFaceClasses[props.variant],
])

const labelClasses = computed(() => [
  'relative z-1 inline-flex h-full items-center justify-center gap-2 whitespace-nowrap transform transition-transform duration-[var(--duration-base)] group-active:scale-85',
  labelSizeClasses[props.size],
])
</script>

<template>
  <NuxtLink
    v-if="to"
    :to="to"
    :class="classes"
    :aria-disabled="disabled || undefined"
  >
    <span
      aria-hidden="true"
      :class="faceClasses"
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
  >
    <span
      aria-hidden="true"
      :class="faceClasses"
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
  >
    <span
      aria-hidden="true"
      :class="faceClasses"
    />
    <span :class="labelClasses">
      <slot />
    </span>
  </button>
</template>
