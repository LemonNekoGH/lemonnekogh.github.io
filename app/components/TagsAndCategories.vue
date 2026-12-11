<template>
  <div class="max-w-[1220px] mx-auto flex flex-col gap-5">
    <section class="surface">
      <div class="px-5 py-4 text-xl font-bold">
        {{ showType === 'tags' ? '标签' : '分类' }}
      </div>
      <div class="divider" />
      <div class="p-5">
        <div class="flex flex-wrap gap-2.5">
          <NuxtLink
            v-for="item of items"
            :key="item"
            :to="`/${showType}?active=${encodeURIComponent(item)}`"
            class="chip"
            :class="activeItem === item ? 'border-ink' : 'border-transparent'"
            :style="{ backgroundColor: showType === 'tags' ? tagColorMap[item] : 'var(--color-accent)' }"
            :aria-current="activeItem === item ? 'page' : undefined"
          >
            <span
              v-if="activeItem === item"
              class="font-bold"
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
