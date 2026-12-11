<template>
  <NuxtLink
    :to="data.path"
    class="surface group block cursor-pointer p-5 no-underline text-inherit transition-all duration-[250ms] hover:border-l-[10px] active:bg-ink active:text-paper"
  >
    <div class="text-xl font-bold">
      {{ data.title }}
    </div>
    <div class="mt-2.5 text-sm text-muted group-active:text-white/87">
      {{ createTime }}
    </div>
    <div
      v-if="data.description"
      class="mt-5 text-sm leading-[1.7]"
    >
      {{ data.description }}
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
import type { BlogArticle } from '~/composables/useBlogArticles'
import { formatDateTime } from '~/utils/colors'

const props = defineProps<{
  data: BlogArticle
}>()

const createTime = computed(() => formatDateTime(props.data.createTime))
</script>
