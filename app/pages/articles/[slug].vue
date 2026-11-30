<template>
  <div class="article-page">
    <div
      v-if="page"
      class="article-container"
    >
      <div
        v-if="page.wip"
        class="wip-alert"
        role="status"
      >
        本文章尚未完成，内容可能出现较大改动
      </div>
      <article class="article-card">
        <div class="article-card-header">
          <button
            type="button"
            class="article-back-btn"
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
          <div class="neko-divider-right" />
          <div class="article-card-header-titles">
            <h1 class="article-title">
              {{ page.title }}
            </h1>
            <div class="article-subtitle">
              <div class="post-times">
                <div>发布时间：{{ createTime }}</div>
              </div>
            </div>
          </div>
        </div>
        <div class="neko-divider" />
        <div class="article-content">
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
import { formatDateTime } from '~/utils/colors'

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

<style lang="less" scoped>
.post-times {
  display: flex;
  flex-direction: row;
  font-size: 14px;
  color: #555555;
  margin-top: 6px;
}

@media screen and (max-width: 600px) {
  .post-times {
    flex-direction: column;
  }
}

.wip-alert {
  border: 2px solid #d97706;
  background: #fffbeb;
  color: #b45309;
  padding: 12px 16px;
  font-size: 14px;
  font-weight: 600;
}

.article {
  &-page {
    display: flex;
    flex-direction: row;
    justify-content: center;
  }

  &-container {
    width: 100%;
    max-width: 1220px;
  }

  &-card {
    margin-top: 12px;
    border: 2px solid #000000;

    &-header {
      display: flex;
      align-items: stretch;

      &-titles {
        padding: 20px;
        min-width: 0;
        flex: 1;
      }
    }
  }

  &-title {
    margin: 0;
    font-size: 20px;
    font-weight: bold;
    line-height: 1.4;
  }

  &-content {
    padding: 20px;
  }

  &-back-btn {
    transition: all 250ms;
    min-height: 90px;
    width: 90px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #000000;

    &:hover {
      background: #000000;
      color: #ffffff;
    }

    &:active {
      transform: scale(0.9);
    }
  }
}

@media screen and (max-width: 600px) {
  .article {
    &-back-btn {
      width: 64px;
      min-height: 72px;
    }

    &-card-header-titles,
    &-content {
      padding: 16px;
    }
  }
}
</style>
