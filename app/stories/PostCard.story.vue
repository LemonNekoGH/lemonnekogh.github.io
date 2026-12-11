<script setup lang="ts">
import PostCard from '~/components/PostCard.vue'

const defaultPost = {
  to: '/articles/example',
  title: '示例文章',
  date: '2026 年 12 月 11 日 10:30:00',
  description: '这里是一段文章描述。',
}

const longPost = {
  to: '/articles/long',
  title: '一篇标题很长很长的文章，用来观察卡片在窄屏下的换行表现',
  date: '2026 年 12 月 11 日 10:30:00',
  description: '这段描述也刻意写得很长，用来检查多行文本的间距、行高，以及卡片在内容变多之后的高度变化。',
}

const noDescriptionPost = {
  to: '/articles/no-description',
  title: '没有描述的文章',
  date: '2026 年 12 月 11 日 10:30:00',
}
</script>

<template>
  <Story
    title="Components/PostCard"
    :layout="{ type: 'single' }"
  >
    <Variant title="Default">
      <div class="p-6">
        <PostCard v-bind="defaultPost" />
      </div>
    </Variant>
    <Variant title="Long text">
      <div class="p-6">
        <PostCard v-bind="longPost" />
      </div>
    </Variant>
    <Variant title="No description">
      <div class="p-6">
        <PostCard v-bind="noDescriptionPost" />
      </div>
    </Variant>
  </Story>
</template>
