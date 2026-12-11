<template>
  <div
    v-if="visible"
    id="loading-page"
    class="fixed inset-0 z-[99999] h-full w-full overflow-hidden motion-reduce:hidden"
    role="status"
    aria-live="polite"
  >
    <div
      ref="blue"
      class="absolute inset-0 h-full w-full origin-right bg-preloader-blue"
    />
    <div
      ref="pink"
      class="absolute inset-0 h-full w-full origin-right bg-preloader-pink"
    />
    <div
      id="loading-page-content-clip"
      ref="clip"
      class="absolute top-0 right-0 h-full w-full overflow-hidden"
    >
      <div
        id="loading-page-content"
        class="absolute top-0 right-0 flex h-full w-screen items-center justify-center"
      >
        <div
          id="loading-page-content-box"
          class="flex w-1/2 flex-col text-center text-[25px] leading-[50px] text-paper min-[1264px]:w-2/5 min-[1904px]:w-[30%]"
        >
          <div
            id="loading-page-text"
            ref="text"
            class="transform scale-0"
          >
            {{ label }}
          </div>
          <div
            id="loading-page-progress"
            ref="progress"
            class="box-content h-5 transform scale-0 border-2 border-solid border-paper bg-white/50"
          >
            <div
              id="loading-page-progress-bar"
              ref="bar"
              class="relative -top-0.5 h-6 w-[66.6%] origin-left transform scale-x-0 bg-paper"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { createTimeline, cubicBezier } from 'animejs'
import { PRELOADER_COOLDOWN_MS, PRELOADER_FORCE_QUERY, PRELOADER_STORAGE_KEY } from '~/utils/preloader'

const visible = ref(true)
const label = ref('Preloading')

const blue = useTemplateRef<HTMLElement>('blue')
const pink = useTemplateRef<HTMLElement>('pink')
const clip = useTemplateRef<HTMLElement>('clip')
const text = useTemplateRef<HTMLElement>('text')
const progress = useTemplateRef<HTMLElement>('progress')
const bar = useTemplateRef<HTMLElement>('bar')

let timeline: ReturnType<typeof createTimeline> | undefined

onMounted(async () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    visible.value = false
    return
  }

  const forcePreloader = new URLSearchParams(window.location.search).has(PRELOADER_FORCE_QUERY)

  if (!forcePreloader) {
    try {
      const lastShown = Number(localStorage.getItem(PRELOADER_STORAGE_KEY)) || 0
      if (Date.now() - lastShown < PRELOADER_COOLDOWN_MS) {
        visible.value = false
        return
      }
      localStorage.setItem(PRELOADER_STORAGE_KEY, String(Date.now()))
    }
    catch {
      // Storage can be unavailable in privacy modes; play normally then.
    }
  }

  const blueEl = blue.value
  const pinkEl = pink.value
  const clipEl = clip.value
  const textEl = text.value
  const progressEl = progress.value
  const barEl = bar.value
  if (!blueEl || !pinkEl || !clipEl || !textEl || !progressEl || !barEl) return

  const ease = cubicBezier(0, 0, 0.13, 1)
  const animation = createTimeline({
    defaults: {
      ease,
      duration: 750,
    },
    autoplay: false,
  })
    .add(textEl, { scale: [0, 1], duration: 1000 }, 0)
    .add(progressEl, { scale: [0, 1], duration: 1000 }, 250)
    .add(textEl, { opacity: [1, 0], duration: 250, ease: 'linear' }, 1000)
    .add(barEl, { scaleX: [0, 1] }, 1250)
    .call(() => {
      label.value = 'Loading'
    }, 1250)
    .add(textEl, { opacity: [0, 1], duration: 250, ease: 'linear' }, 1250)
    .add(barEl, { scaleX: [1, 8], duration: 1000, ease: cubicBezier(1, 0, 1, 0) }, 2000)
    .add(pinkEl, { scaleX: [1, 0] }, 3000)
    .add(clipEl, { width: ['100%', '0%'] }, 3000)
    .add(blueEl, { scaleX: [1, 0] }, 3250)
    .call(() => {
      timeline = undefined
      visible.value = false
    }, 4350)

  // animation.speed = 0.05
  timeline = animation
  timeline.play()
  await animation
})

onBeforeUnmount(() => {
  timeline?.cancel()
  timeline = undefined
})
</script>
