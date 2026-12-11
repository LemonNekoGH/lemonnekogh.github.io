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

<style scoped>
.post-card {
  display: block;
  text-decoration: none;
  color: inherit;
  transition:
    border-left-width var(--transition-base),
    background-color var(--transition-base),
    color var(--transition-base);
  border: var(--border);
  box-sizing: border-box;
  padding: 20px;
  cursor: pointer;
}

.post-card:hover {
  border-left-width: 10px;
}

.post-card:active {
  background: var(--color-ink);
  color: var(--color-paper);
}

.post-card-title {
  font-size: 20px;
  font-weight: bold;
}

.post-card-info {
  margin-top: 10px;
  font-size: 14px;
  color: var(--color-muted);
}

.post-card-description {
  margin-top: 20px;
  font-size: 14px;
  line-height: 1.7;
}

.post-card:active .post-card-info {
  color: rgb(255 255 255 / 87%);
}
</style>
