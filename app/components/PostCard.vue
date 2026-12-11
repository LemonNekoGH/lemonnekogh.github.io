<script setup lang="ts">
defineProps<{
  to: string
  title: string
  date: string
  description?: string
}>()

const {
  progressClasses,
  handlePointerEnter,
  handlePointerLeave,
  handlePointerDown,
  handlePointerUp,
  handlePointerCancel,
  handleAnimationEnd,
} = useProgress()
</script>

<template>
  <NuxtLink
    :to="to"
    class="surface group relative block cursor-pointer overflow-hidden p-5 no-underline text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
    :class="progressClasses"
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

    <div class="relative z-1">
      <div class="text-xl font-bold">
        {{ title }}
      </div>
      <div class="mt-2.5 text-sm text-muted">
        {{ date }}
      </div>
      <div
        v-if="description"
        class="mt-5 text-sm leading-[var(--leading-base)]"
      >
        {{ description }}
      </div>
    </div>
  </NuxtLink>
</template>
