<template>
  <div class="min-h-screen flex items-center justify-center">
    <div class="flex flex-col items-center justify-center px-5 py-10 font-medium text-accent-text">
      <div class="text-display">
        {{ error?.statusCode || 404 }}
      </div>
      <div class="mt-2 text-2xl text-ink">
        {{ error?.statusCode === 404 ? '页面被猫咪吃掉了' : (error?.statusMessage || '发生了一些错误') }}
      </div>
      <BaseButton
        class="mt-6"
        @click="handleBack"
      >
        返回首页
      </BaseButton>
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
