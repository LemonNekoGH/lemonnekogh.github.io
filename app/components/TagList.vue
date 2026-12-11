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
        <BaseChip
          v-for="item of items"
          :key="item"
          :to="`/tags/${encodeURIComponent(item)}`"
          :active="active === item"
          :color="colorMap[item]"
        >
          {{ item }}
        </BaseChip>
      </div>
    </div>
  </section>
</template>
