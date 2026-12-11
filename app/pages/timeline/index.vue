<template>
  <div class="page-content">
    <div class="relative flex flex-col gap-6 pl-7">
      <div
        class="absolute left-[7px] top-2 bottom-2 w-0.5 bg-ink"
        aria-hidden="true"
      />
      <section
        v-for="(monthPosts, month) of postsByMonth"
        :key="month"
        class="relative"
      >
        <div
          class="absolute -left-7 top-5 h-4 w-4 rounded-full border-2 border-solid border-ink bg-accent"
          aria-hidden="true"
        />
        <div class="surface">
          <h2 class="m-0 px-5 py-3.5 text-lg font-bold">
            {{ month }}
          </h2>
          <div class="divider" />
          <ul class="m-0 list-none p-0">
            <li
              v-for="post in monthPosts"
              :key="post.path"
              class="border-b border-solid border-line last:border-b-0"
            >
              <NuxtLink
                :to="post.path"
                class="block px-5 py-3 text-inherit no-underline transition-colors duration-[var(--duration-fast)] hover:bg-ink hover:text-on-ink"
              >
                {{ post.title }}
              </NuxtLink>
            </li>
          </ul>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
const { postsByMonth } = useBlogArticles()

useSeoMeta({
  title: '时间线',
})
</script>
