<template>
  <div class="flex justify-center">
    <div
      v-if="page"
      class="w-full max-w-[1220px]"
    >
      <div
        v-if="page.wip"
        class="border-2 border-solid border-warning bg-warning-bg px-4 py-3 text-sm font-semibold text-warning-text"
        role="status"
      >
        本文章尚未完成，内容可能出现较大改动
      </div>
      <article class="surface mt-3">
        <div class="flex items-stretch">
          <button
            type="button"
            class="flex w-[90px] min-h-[90px] shrink-0 items-center justify-center text-ink transition-[background-color,color,transform] duration-[250ms] hover:bg-ink hover:text-paper active:scale-90 max-[600px]:w-16 max-[600px]:min-h-[72px]"
            aria-label="返回"
            @click="goBack"
          >
            <svg
              viewBox="0 0 24 24"
              width="28"
              height="28"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5" />
              <path d="M12 19l-7-7 7-7" />
            </svg>
          </button>
          <div class="divider-right" />
          <div class="min-w-0 flex-1 p-5 max-[600px]:p-4">
            <h1 class="m-0 text-xl font-bold leading-[1.4]">
              {{ page.title }}
            </h1>
            <div>
              <div class="mt-1.5 flex flex-row text-sm text-muted max-[600px]:flex-col">
                <div>发布时间：{{ createTime }}</div>
              </div>
            </div>
          </div>
        </div>
        <div class="divider" />
        <div class="p-5 max-[600px]:p-4">
          <ContentRenderer
            :value="page"
            class="blog-content"
          />
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { formatDateTime } from '~/utils/date'

const route = useRoute()
const router = useRouter()

const { data: page } = await useAsyncData(`article:${route.path}`, async () => {
  const exact = await queryCollection('articles').path(route.path).first()
  if (exact) return exact
  const lower = route.path.toLowerCase()
  if (lower !== route.path) {
    return await queryCollection('articles').path(lower).first()
  }
  return null
})

if (!page.value) {
  throw createError({
    statusCode: 404,
    statusMessage: '页面被猫咪吃掉了',
  })
}

const createTime = computed(() => (page.value ? formatDateTime(page.value.createTime) : ''))

useSeoMeta({
  title: () => page.value?.title ?? '文章',
  description: () => page.value?.description ?? '柠喵的博客，用于记录各种各样的东西',
  ogType: 'article',
  articlePublishedTime: () => page.value ? new Date(page.value.createTime).toISOString() : undefined,
})

function goBack() {
  if (import.meta.client && window.history.length > 1) {
    router.back()
  }
  else {
    router.push('/')
  }
}
</script>
