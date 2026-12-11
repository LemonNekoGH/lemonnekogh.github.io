<template>
  <div class="card-404-container">
    <div class="card-404">
      <div class="card-404-code">
        {{ error?.statusCode || 404 }}
      </div>
      <div class="card-404-text">
        {{ error?.statusCode === 404 ? '页面被猫咪吃掉了' : (error?.statusMessage || '发生了一些错误') }}
      </div>
      <button
        type="button"
        class="btn-back"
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

<style scoped>
.card-404-container {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
}

.card-404 {
  align-items: center;
  justify-content: center;
  display: flex;
  flex-direction: column;
  color: var(--color-accent-light);
  font-weight: 500;
  padding: 40px 20px;
}

.card-404-code {
  font-size: 96px;
  line-height: 1.1;
}

.card-404-text {
  font-size: 24px;
  margin-top: 8px;
  color: #333333;
}

.btn-back {
  margin-top: 24px;
  border: var(--border);
  padding: 8px 20px;
  font-weight: bold;
  color: var(--color-ink);
  transition:
    background-color var(--transition-base),
    color var(--transition-base);
}

.btn-back:hover {
  background: var(--color-ink);
  color: var(--color-paper);
}
</style>
