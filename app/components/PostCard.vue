<script setup lang="ts">
defineProps<{
  to: string
  title: string
  date: string
  description?: string
}>()

const { begin } = usePageTransition()

function handleClick(event: MouseEvent) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

  begin()
}
</script>

<template>
  <NuxtLink
    :to="to"
    class="surface post-card group relative block cursor-pointer p-5 no-underline text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
    @click="handleClick"
  >
    <span
      aria-hidden="true"
      class="card-progress-bar"
    />

    <div class="post-card-content relative z-1">
      <div class="min-h-14 text-xl font-bold">
        {{ title }}
      </div>
      <div class="mt-2.5 text-sm text-muted">
        {{ date }}
      </div>
      <div
        v-if="description"
        class="mt-5 line-clamp-2 min-h-12 text-sm leading-[var(--leading-base)]"
      >
        {{ description }}
      </div>
      <div
        v-else
        class="mt-5 min-h-12"
      />
    </div>
  </NuxtLink>
</template>
