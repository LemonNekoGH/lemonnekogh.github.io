<template>
  <div class="min-h-screen flex flex-col">
    <header class="flex justify-center border-b-2 border-solid border-ink px-5">
      <div class="w-full max-w-[1220px] min-h-[60px] flex items-center flex-wrap gap-2.5 py-2">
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
          <NuxtLink
            v-for="tab of tabs"
            :key="tab.name"
            :to="tab.to"
            class="nav-link"
            :class="isActive(tab.to) ? 'border-ink' : 'border-transparent'"
          >
            {{ tab.name }}
          </NuxtLink>
        </nav>
      </div>
    </header>
    <main class="flex-1 p-5">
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
  { name: '归档', to: '/archive' },
  { name: '分类', to: '/categories' },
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
