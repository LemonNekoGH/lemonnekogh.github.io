<template>
  <div class="site-shell">
    <header class="header">
      <div class="header-container">
        <NuxtLink
          to="/"
          class="header-title"
        >
          柠喵的布洛阁
        </NuxtLink>
        <div class="spacer" />
        <nav
          class="header-links"
          aria-label="主导航"
        >
          <NuxtLink
            v-for="tab of tabs"
            :key="tab.name"
            :to="tab.to"
            class="header-link"
            :class="{ 'header-link-active': isActive(tab.to) }"
          >
            {{ tab.name }}
          </NuxtLink>
        </nav>
      </div>
    </header>
    <main class="main">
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

<style lang="less" scoped>
.site-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  display: flex;
  justify-content: center;
  border-bottom: 2px solid #000000;
  padding: 0 20px;

  &-container {
    width: 100%;
    max-width: 1220px;
    min-height: 60px;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    padding: 8px 0;
  }

  &-title {
    font-size: 20px;
    font-weight: bold;
    text-decoration: none;
    color: #000000;
  }

  &-links {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 10px;
  }

  &-link {
    font-weight: bold;
    text-decoration: none;
    color: #000000;
    transition: all 250ms;
    border: 2px solid #ffffff;
    padding: 5px 10px;

    &:hover,
    &-active {
      border-color: #000000;
    }

    &:active {
      background: #000000;
      color: #ffffff;
    }
  }
}

.spacer {
  flex: 1;
}

.main {
  flex: 1;
  padding: 20px;
}
</style>
