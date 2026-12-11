<template>
  <div class="page page-stack">
    <PostCard
      v-for="item in posts"
      :key="item.path"
      :to="item.path"
      :title="item.title"
      :date="formatDateTime(item.createTime)"
      :description="articleExcerpt(item, CARD_DESCRIPTION_LENGTH)"
    />
  </div>
</template>

<script setup lang="ts">
import { formatDateTime } from '~/utils/date'
import { articleExcerpt } from '~/utils/article'

const CARD_DESCRIPTION_LENGTH = 96

const { posts } = useBlogArticles()

useHead({
  titleTemplate: '%s',
  title: '柠喵的布洛阁',
})
</script>
