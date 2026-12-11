<template>
  <div class="flex justify-center">
    <div class="w-full max-w-[1220px] flex flex-col gap-5">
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
