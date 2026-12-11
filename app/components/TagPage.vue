<script setup lang="ts">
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
  <div class="max-w-[1220px] mx-auto flex flex-col gap-5">
    <TagList
      :items="tags"
      :active="activeTag"
      :color-map="tagColorMap"
    />

    <div
      v-if="filteredPosts.length > 0"
      class="flex flex-col gap-5"
    >
      <PostCardEl
        v-for="post of filteredPosts"
        :key="post.path"
        :data="post"
      />
    </div>
  </div>
</template>
