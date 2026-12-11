<template>
  <div
    v-if="visible"
    id="loading-page"
    :class="{ 'scale-x-out': pageClosing }"
    @animationend="onAnimationEnd"
  >
    <div
      v-if="showLayer1"
      id="loading-page-1"
    >
      <div id="loading-page-content">
        <div
          id="loading-page-text"
          :class="textClass"
        >
          {{ label }}
        </div>
        <div
          id="loading-page-progress"
          :class="progressClass"
        >
          <div
            id="loading-page-progress-bar"
            :class="barClass"
          />
        </div>
      </div>
    </div>
    <div
      id="loading-page-2"
      :class="layer2Class"
    />
  </div>
</template>

<script setup lang="ts">
const visible = ref(false)
const showLayer1 = ref(true)
const label = ref('Preloading')
const textClass = ref('loading-start')
const progressClass = ref('scale-0')
const barClass = ref('scale-x-0')
const layer2Class = ref('scale-x-0')
const pageClosing = ref(false)

let stepTimer: ReturnType<typeof setTimeout> | undefined
let closeTimer: ReturnType<typeof setTimeout> | undefined

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return
  }
  visible.value = true
  stepTimer = setTimeout(() => {
    progressClass.value = 'loading-start'
  }, 250)
})

onBeforeUnmount(() => {
  if (stepTimer) clearTimeout(stepTimer)
  if (closeTimer) clearTimeout(closeTimer)
})

function onAnimationEnd(event: AnimationEvent) {
  const target = event.target as HTMLElement | null
  if (!target) return
  const name = event.animationName

  if (target.id === 'loading-page-text') {
    if (name === 'preloader-scale-in') {
      textClass.value = 'fade-out'
    }
    else if (name === 'preloader-fade-out') {
      label.value = 'Loading'
      textClass.value = 'fade-in'
    }
  }
  else if (target.id === 'loading-page-progress') {
    if (name === 'preloader-scale-in') {
      barClass.value = 'scale-x-in'
    }
  }
  else if (target.id === 'loading-page-progress-bar') {
    if (name === 'preloader-scale-x-in') {
      barClass.value = 'loading-progress-break'
    }
    else if (name === 'preloader-scale-x-infinity') {
      layer2Class.value = 'scale-x-in'
      closeTimer = setTimeout(() => {
        pageClosing.value = true
      }, 250)
    }
  }
  else if (target.id === 'loading-page-2') {
    if (name === 'preloader-scale-x-in') {
      showLayer1.value = false
    }
  }
  else if (target.id === 'loading-page') {
    if (name === 'preloader-scale-x-out') {
      visible.value = false
    }
  }
}
</script>

<style>
@keyframes preloader-scale-in {
  0% {
    transform: scale(0);
  }
  100% {
    transform: scale(1);
  }
}

@keyframes preloader-scale-x-in {
  0% {
    transform: scaleX(0);
    transform-origin: left;
  }
  100% {
    transform: scaleX(1);
    transform-origin: left;
  }
}

@keyframes preloader-scale-x-out {
  0% {
    transform: scaleX(1);
    transform-origin: right;
  }
  100% {
    transform: scaleX(0);
    transform-origin: right;
  }
}

@keyframes preloader-fade-out {
  0% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}

@keyframes preloader-fade-in {
  0% {
    opacity: 0;
  }
  100% {
    opacity: 1;
  }
}

@keyframes preloader-scale-x-infinity {
  0% {
    transform: scaleX(1);
    transform-origin: left;
  }
  100% {
    transform: scaleX(8);
    transform-origin: left;
  }
}
</style>

<style scoped>
.loading-start {
  animation: cubic-bezier(0, 0, 0.13, 1) preloader-scale-in 1000ms forwards;
}

.fade-out {
  animation: linear preloader-fade-out 250ms forwards;
}

.fade-in {
  animation: linear preloader-fade-in 250ms forwards;
}

.scale-0 {
  transform: scale(0);
}

.scale-x-0 {
  transform: scaleX(0);
  transform-origin: left;
}

.scale-x-in {
  animation: cubic-bezier(0, 0, 0.13, 1) preloader-scale-x-in 750ms forwards;
}

.scale-x-out {
  animation: cubic-bezier(0, 0, 0.13, 1) preloader-scale-x-out 750ms forwards;
}

.loading-progress-break {
  animation: cubic-bezier(1, 0, 1, 0) preloader-scale-x-infinity 1000ms forwards;
}

#loading-page {
  z-index: 99999;
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

#loading-page-1,
#loading-page-2 {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

#loading-page-1 {
  background-color: var(--color-preloader-pink);
}

#loading-page-2 {
  background-color: var(--color-preloader-blue);
}

#loading-page-content {
  color: var(--color-paper);
  font-size: 25px;
  line-height: 50px;
  text-align: center;
  display: flex;
  flex-direction: column;
  width: 50%;
}

#loading-page-progress {
  box-sizing: content-box !important;
  height: 20px;
  border: 2px solid var(--color-paper);
  background-color: rgba(255, 255, 255, 0.5);
}

#loading-page-progress-bar {
  position: relative;
  top: -2px;
  height: 24px;
  width: 66.6%;
  background-color: var(--color-paper);
}

@media screen and (min-width: 1904px) {
  #loading-page-content {
    width: 30%;
  }
}

@media screen and (min-width: 1264px) and (max-width: 1904px) {
  #loading-page-content {
    width: 40%;
  }
}
</style>
