<script setup lang="ts">
defineProps<{
  to: string
  title: string
  date: string
  description?: string
}>()
</script>

<template>
  <NuxtLink
    :to="to"
    class="surface group block cursor-pointer p-5 no-underline text-ink transition-all duration-[var(--duration-base)] hover:border-l-[10px] active:bg-ink active:text-on-ink"
  >
    <div class="text-xl font-bold">
      {{ title }}
    </div>
    <div class="mt-2.5 text-sm text-muted group-active:text-on-ink">
      {{ date }}
    </div>
    <div
      v-if="description"
      class="mt-5 text-sm leading-[var(--leading-base)]"
    >
      {{ description }}
    </div>
  </NuxtLink>
</template>
