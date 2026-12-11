<template>
  <div class="min-h-screen flex flex-col">
    <header class="border-b-2 border-solid border-ink page-gutter">
      <div class="page min-h-[var(--layout-header)] flex items-center flex-wrap gap-2.5 py-2">
        <NuxtLink
          to="/"
          class="text-xl font-bold no-underline text-ink"
        >
          柠喵的布洛阁
        </NuxtLink>
        <div class="flex-1" />
        <nav
          class="flex flex-row flex-wrap gap-2.5"
          aria-label="主导航"
        >
          <BaseButton
            v-for="tab of tabs"
            :key="tab.name"
            :to="tab.to"
            :variant="isActive(tab.to) ? 'secondary' : 'ghost'"
            size="md"
            :aria-current="isActive(tab.to) ? 'page' : undefined"
          >
            {{ tab.name }}
          </BaseButton>
        </nav>
      </div>
    </header>
    <main class="flex-1 page-gutter py-5">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
interface Tab {
  name: string
  to: string
}

const route = useRoute()

const tabs: Tab[] = [
  { name: '首页', to: '/' },
  { name: '时间线', to: '/timeline' },
  { name: '标签', to: '/tags' },
  { name: '友链', to: '/friends' },
]

function isActive(to: string): boolean {
  if (to === '/') {
    return route.path === '/'
  }
  return route.path.startsWith(to)
}
</script>
