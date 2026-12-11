<script setup lang="ts">
defineProps<{
  items: string[]
  active?: string
  colorMap: Record<string, string>
}>()
</script>

<template>
  <section class="surface">
    <div class="px-5 py-4 text-xl font-bold">
      标签
    </div>
    <div class="divider" />
    <div class="p-5">
      <div class="flex flex-wrap gap-2.5">
        <NuxtLink
          v-for="item of items"
          :key="item"
          :to="`/tags/${encodeURIComponent(item)}`"
          class="chip"
          :class="active === item ? 'border-ink' : 'border-transparent'"
          :style="{ backgroundColor: colorMap[item] }"
          :aria-current="active === item ? 'page' : undefined"
        >
          <span
            v-if="active === item"
            class="font-bold"
            aria-hidden="true"
          >✓</span>
          <span>{{ item }}</span>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
