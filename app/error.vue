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

<style scoped lang="less">
@import '~/assets/css/main.less';

.card-404 {
  align-items: center;
  justify-content: center;
  display: flex;
  flex-direction: column;
  color: @accent1;
  font-weight: 500;
  padding: 40px 20px;

  &-code {
    font-size: 96px;
    line-height: 1.1;
  }

  &-text {
    font-size: 24px;
    margin-top: 8px;
    color: #333333;
  }

  &-container {
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .btn-back {
    margin-top: 24px;
    border: 2px solid #000000;
    padding: 8px 20px;
    font-weight: bold;
    color: #000000;
    transition: all 250ms;

    &:hover {
      background: #000000;
      color: #ffffff;
    }
  }
}
</style>
