<script setup lang="ts">
import { formatDateTime } from '~/utils/date'

const route = useRoute()
const { posts, tags, tagColorMap } = useBlogArticles()

const activeTag = computed(() => {
  const tag = route.params.tag
  return typeof tag === 'string' ? tag : ''
})

const filteredPosts = computed(() => {
  if (!activeTag.value) return []
  return posts.value.filter(post => Array.isArray(post.tags) && post.tags.includes(activeTag.value))
})
</script>

<template>
  <div class="page page-stack">
    <TagList
      :items="tags"
      :active="activeTag"
      :color-map="tagColorMap"
    />

    <div
      v-if="filteredPosts.length > 0"
      class="flex flex-col gap-5"
    >
      <PostCard
        v-for="post of filteredPosts"
        :key="post.path"
        :to="post.path"
        :title="post.title"
        :date="formatDateTime(post.createTime)"
        :description="post.description"
      />
    </div>
  </div>
</template>
