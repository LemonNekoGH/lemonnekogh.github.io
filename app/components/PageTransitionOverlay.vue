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
        :class="leaving ? 'page-transition-layer-leaving' : 'page-transition-layer-entering'"
        @animationend="handleAnimationEnd"
      />
    </div>
  </Teleport>
</template>

<script setup lang="ts">
const { active, leaving, manual, markCovered, finish, reset } = usePageTransition()
const nuxtApp = useNuxtApp()
const route = useRoute()
const layer = useTemplateRef<HTMLElement>('layer')

let stopPageHook: (() => void) | undefined
let startedPath = ''
let finishTimer: ReturnType<typeof setTimeout> | undefined
let hideTimer: ReturnType<typeof setTimeout> | undefined

watch(active, (isActive) => {
  if (!isActive) {
    stopPageHook?.()
    stopPageHook = undefined
    clearTimeout(finishTimer)
    clearTimeout(hideTimer)
    return
  }

  startedPath = route.path
  stopPageHook = nuxtApp.hook('page:finish', () => {
    if (manual.value || route.path === startedPath) return
    finish()
  })
  finishTimer = setTimeout(finish, 5000)
})

watch(leaving, (isLeaving) => {
  if (!isLeaving) return

  clearTimeout(finishTimer)
  hideTimer = setTimeout(reset, 800)
})

function handleAnimationEnd(event: AnimationEvent) {
  if (event.target !== layer.value) return

  if (event.animationName === 'page-transition-in') {
    markCovered()
    return
  }

  if (event.animationName === 'page-transition-out' && leaving.value) {
    clearTimeout(hideTimer)
    reset()
  }
}

onBeforeUnmount(() => {
  stopPageHook?.()
  clearTimeout(finishTimer)
  clearTimeout(hideTimer)
})
</script>
