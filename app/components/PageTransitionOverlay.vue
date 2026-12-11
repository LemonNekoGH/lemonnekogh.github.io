<template>
  <Teleport to="body">
    <div
      v-if="active"
      class="fixed inset-0 z-[99990]"
      aria-hidden="true"
    >
      <div
        ref="layer"
        class="page-transition-layer h-full w-full bg-preloader-blue"
        :class="leaving
          ? 'origin-right scale-x-0'
          : covering
            ? 'origin-left scale-x-100'
            : 'origin-left scale-x-0'"
        @transitionend="handleTransitionEnd"
      />
    </div>
  </Teleport>
</template>

<script setup lang="ts">
const { active, leaving, finish, reset } = usePageTransition()
const nuxtApp = useNuxtApp()
const layer = useTemplateRef<HTMLElement>('layer')
const covering = ref(false)

const MIN_VISIBLE_MS = 650

let stopPageHook: (() => void) | undefined
let finishTimer: ReturnType<typeof setTimeout> | undefined
let hideTimer: ReturnType<typeof setTimeout> | undefined
let minVisibleTimer: ReturnType<typeof setTimeout> | undefined
let visibleSince = 0

watch(active, (isActive) => {
  if (!isActive) {
    stopPageHook?.()
    stopPageHook = undefined
    covering.value = false
    clearTimeout(finishTimer)
    clearTimeout(hideTimer)
    clearTimeout(minVisibleTimer)
    return
  }

  visibleSince = performance.now()
  covering.value = false
  nextTick(() => {
    requestAnimationFrame(() => {
      if (active.value && !leaving.value) covering.value = true
    })
  })
  stopPageHook = nuxtApp.hook('page:finish', finishAfterMinimum)
  finishTimer = setTimeout(finish, 5000)
})

watch(leaving, (isLeaving) => {
  if (!isLeaving) return

  clearTimeout(finishTimer)
  hideTimer = setTimeout(reset, 800)
})

function finishAfterMinimum() {
  const remaining = MIN_VISIBLE_MS - (performance.now() - visibleSince)
  if (remaining <= 0) {
    finish()
    return
  }

  clearTimeout(minVisibleTimer)
  minVisibleTimer = setTimeout(finish, remaining)
}

function handleTransitionEnd(event: TransitionEvent) {
  if (event.target !== layer.value || !leaving.value) return
  clearTimeout(hideTimer)
  reset()
}

onBeforeUnmount(() => {
  stopPageHook?.()
  clearTimeout(finishTimer)
  clearTimeout(hideTimer)
  clearTimeout(minVisibleTimer)
})
</script>
