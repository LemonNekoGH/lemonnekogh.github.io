<template>
  <div class="page page-stack">
    <PostCard
      v-for="item in posts"
      :key="item.path"
      :to="item.path"
      :title="item.title"
      :date="formatDateTime(item.createTime)"
      :description="item.description"
    />
  </div>
</template>

<script setup lang="ts">
import { formatDateTime } from '~/utils/date'

const { posts } = useBlogArticles()

useHead({
  titleTemplate: '%s',
  title: '柠喵的布洛阁',
})
</script>
