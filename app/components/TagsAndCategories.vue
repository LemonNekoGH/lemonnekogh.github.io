<template>
  <div class="max-w-[1220px] mx-auto flex flex-col gap-5">
    <section class="surface">
      <div class="px-5 py-4 text-xl font-bold">
        {{ showType === 'tags' ? '标签' : '分类' }}
      </div>
      <div class="neko-divider" />
      <div class="p-5">
        <div class="flex flex-wrap gap-2.5">
          <NuxtLink
            v-for="item of items"
            :key="item"
            :to="`/${showType}?active=${encodeURIComponent(item)}`"
            class="taxonomy-chip"
            :class="{ 'is-active': activeItem === item }"
            :style="{ backgroundColor: showType === 'tags' ? tagColorMap[item] : 'var(--color-accent)' }"
            :aria-current="activeItem === item ? 'page' : undefined"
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

<style scoped>
.taxonomy-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  color: var(--color-paper);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  border: 2px solid transparent;
  transition:
    transform var(--transition-fast) ease,
    border-color var(--transition-fast) ease;
}

.taxonomy-chip:hover {
  transform: translateY(-1px);
  border-color: var(--color-ink);
}

.taxonomy-chip.is-active {
  border-color: var(--color-ink);
}

.chip-check {
  font-weight: 700;
}
</style>
