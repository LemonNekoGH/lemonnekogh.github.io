<template>
  <div class="posts-container">
    <div class="posts-column">
      <PostCardEl
        v-for="item in posts"
        :key="item.path"
        :data="item"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
const { posts } = useBlogArticles()

useHead({
  titleTemplate: '%s',
  title: '柠喵的布洛阁',
})
</script>

<style scoped lang="less">
.posts-container {
  display: flex;
  justify-content: center;
}

.posts-column {
  width: 100%;
  max-width: 1220px;
  display: flex;
  flex-direction: column;
  row-gap: 20px;
}
</style>
