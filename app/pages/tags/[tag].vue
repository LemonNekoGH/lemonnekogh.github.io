<template>
  <TagPage />
</template>

<script setup lang="ts">
const route = useRoute()

useSeoMeta({
  title: () => `标签：${route.params.tag}`,
})
</script>
