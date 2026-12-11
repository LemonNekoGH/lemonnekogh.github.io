<script setup lang="ts">
const props = defineProps<{
  to: string
  title: string
  date: string
  description?: string
}>()

const { begin, waitForCover, finish } = usePageTransition()

const FLY_MS = 300
const isFlying = ref(false)
let flyStartedAt = 0
let flyFallback: ReturnType<typeof setTimeout> | undefined

function isPlainClick(event: MouseEvent | PointerEvent) {
  return event.button === 0
    && !event.metaKey
    && !event.ctrlKey
    && !event.shiftKey
    && !event.altKey
}

function startFlight() {
  if (isFlying.value) return

  isFlying.value = true
  flyStartedAt = performance.now()
  clearTimeout(flyFallback)
  flyFallback = setTimeout(() => {
    isFlying.value = false
  }, FLY_MS + 200)
}

function handlePointerUp(event: PointerEvent) {
  if (isPlainClick(event)) startFlight()
}

async function handleClick(event: MouseEvent) {
  if (!isPlainClick(event)) return

  event.preventDefault()
  startFlight()

  const remaining = Math.max(0, FLY_MS - (performance.now() - flyStartedAt))
  await new Promise(resolve => setTimeout(resolve, remaining))

  clearTimeout(flyFallback)
  begin({ manual: true })
  await waitForCover()

  try {
    await navigateTo(props.to)

    const startedAt = performance.now()
    while (!document.querySelector('article h1') && performance.now() - startedAt < 2000) {
      await new Promise(requestAnimationFrame)
    }

    await nextTick()
    requestAnimationFrame(() => finish())
  }
  catch {
    isFlying.value = false
    finish()
  }
}

onBeforeUnmount(() => {
  clearTimeout(flyFallback)
})
</script>

<template>
  <NuxtLink
    :to="to"
    :class="isFlying ? 'is-flying' : ''"
    class="surface post-card group relative block cursor-pointer p-5 no-underline text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
    @pointerup.capture="handlePointerUp"
    @click.capture="handleClick"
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
