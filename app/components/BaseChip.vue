<script setup lang="ts">
const props = withDefaults(defineProps<{
  to?: string
  active?: boolean
  color?: string
}>(), {
  active: false,
})

const classes = computed(() => [
  'chip',
  props.active ? 'border-ink' : 'border-transparent',
])

const style = computed(() => props.color ? { backgroundColor: props.color } : undefined)
</script>

<template>
  <NuxtLink
    v-if="to"
    :to="to"
    :class="classes"
    :style="style"
    :aria-current="active ? 'page' : undefined"
  >
    <span
      v-if="active"
      class="font-bold"
      aria-hidden="true"
    >✓</span>
    <slot />
  </NuxtLink>
  <span
    v-else
    :class="classes"
    :style="style"
  >
    <span
      v-if="active"
      class="font-bold"
      aria-hidden="true"
    >✓</span>
    <slot />
  </span>
</template>
