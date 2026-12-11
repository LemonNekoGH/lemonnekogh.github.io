<template>
  <div class="min-h-screen flex items-center justify-center">
    <div class="flex flex-col items-center justify-center px-5 py-10 font-medium text-accent-light">
      <div class="text-[96px] leading-[1.1]">
        {{ error?.statusCode || 404 }}
      </div>
      <div class="mt-2 text-2xl text-[#333]">
        {{ error?.statusCode === 404 ? '页面被猫咪吃掉了' : (error?.statusMessage || '发生了一些错误') }}
      </div>
      <button
        type="button"
        class="mt-6 border-2 border-solid border-ink px-5 py-2 font-bold text-ink transition-colors duration-[250ms] hover:bg-ink hover:text-paper"
        @click="handleBack"
      >
        返回首页
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{
  error: NuxtError
}>()

function handleBack() {
  clearError({ redirect: '/' })
}
</script>
