<template>
  <NuxtLink
    :to="data.path"
    class="post-card"
  >
    <div class="post-card-title">
      {{ data.title }}
    </div>
    <div class="post-card-info">
      {{ createTime }}
    </div>
    <div
      v-if="data.description"
      class="post-card-description"
    >
      {{ data.description }}
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
import type { BlogArticle } from '~/composables/useBlogArticles'
import { formatDateTime } from '~/utils/colors'

const props = defineProps<{
  data: BlogArticle
}>()

const createTime = computed(() => formatDateTime(props.data.createTime))
</script>

<style scoped lang="less">
.post-card {
  display: block;
  text-decoration: none;
  color: inherit;
  transition: all 250ms;
  border: 2px solid #000000;
  box-sizing: border-box;
  padding: 20px;
  cursor: pointer;

  &-title {
    font-size: 20px;
    font-weight: bold;
  }

  &-description {
    margin-top: 20px;
    font-size: 14px;
    line-height: 1.7;
  }

  &-info {
    margin-top: 10px;
    font-size: 14px;
    color: #555555;
  }

  &:hover {
    border-left-width: 10px;
  }

  &:active {
    background: #000000;
    color: #ffffff;

    .post-card-info {
      color: #dddddd;
    }
  }
}
</style>
