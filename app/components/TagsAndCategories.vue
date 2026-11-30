<template>
  <div class="taxonomy-page">
    <section class="taxonomy-card">
      <div class="taxonomy-title">
        {{ showType === 'tags' ? '标签' : '分类' }}
      </div>
      <div class="neko-divider" />
      <div class="taxonomy-body">
        <div class="tags">
          <NuxtLink
            v-for="item of items"
            :key="item"
            :to="`/${showType}?active=${encodeURIComponent(item)}`"
            class="taxonomy-chip"
            :class="{ 'is-active': activeItem === item }"
            :style="{ backgroundColor: showType === 'tags' ? tagColorMap[item] : '#ff8a65' }"
          >
            <span
              v-if="activeItem === item"
              class="chip-check"
              aria-hidden="true"
            >✓</span>
            <span>{{ item }}</span>
          </NuxtLink>
        </div>
      </div>
    </section>

    <div
      v-if="filteredPosts.length > 0"
      class="filtered-posts"
    >
      <PostCardEl
        v-for="post of filteredPosts"
        :key="post.path"
        :data="post"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  showType?: 'tags' | 'categories'
}>(), {
  showType: 'tags',
})

const route = useRoute()
const { posts, tags, categories, tagColorMap } = useBlogArticles()

const items = computed(() => (props.showType === 'tags' ? tags.value : categories.value))

const activeItem = computed(() => {
  const value = route.query.active
  return typeof value === 'string' ? value : ''
})

const filteredPosts = computed(() => {
  if (!activeItem.value) return []
  if (props.showType === 'tags') {
    return posts.value.filter(post => Array.isArray(post.tags) && post.tags.includes(activeItem.value))
  }
  return posts.value.filter(post => post.category === activeItem.value)
})
</script>

<style scoped lang="less">
.taxonomy-page {
  max-width: 1220px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.taxonomy-card {
  border: 2px solid #000000;
}

.taxonomy-title {
  padding: 16px 20px;
  font-size: 20px;
  font-weight: bold;
}

.taxonomy-body {
  padding: 20px;
}

.taxonomy-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  border: 2px solid transparent;
  transition: transform 150ms ease, border-color 150ms ease;

  &:hover {
    transform: translateY(-1px);
    border-color: #000000;
  }

  &.is-active {
    border-color: #000000;
  }
}

.chip-check {
  font-weight: 700;
}

.filtered-posts {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
</style>
