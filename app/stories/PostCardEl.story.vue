<script setup lang="ts">
import type { BlogArticle } from '~/composables/useBlogArticles'
import PostCardEl from '~/components/PostCardEl.vue'

function createPost(overrides: Partial<BlogArticle>): BlogArticle {
  return {
    path: '/articles/example',
    title: '示例文章',
    description: '这里是一段文章描述。',
    createTime: Date.UTC(2026, 11, 11, 2, 30),
    ...overrides,
  } as BlogArticle
}

const defaultPost = createPost({})
const longPost = createPost({
  path: '/articles/long',
  title: '一篇标题很长很长的文章，用来观察卡片在窄屏下的换行表现',
  description: '这段描述也刻意写得很长，用来检查多行文本的间距、行高，以及卡片在内容变多之后的高度变化。',
})
const noDescriptionPost = createPost({
  path: '/articles/no-description',
  title: '没有描述的文章',
  description: '',
})
</script>

<template>
  <Story
    title="PostCardEl"
    :layout="{ type: 'single' }"
  >
    <Variant title="Default">
      <PostCardEl :data="defaultPost" />
    </Variant>
    <Variant title="Long text">
      <PostCardEl :data="longPost" />
    </Variant>
    <Variant title="No description">
      <PostCardEl :data="noDescriptionPost" />
    </Variant>
  </Story>
</template>
