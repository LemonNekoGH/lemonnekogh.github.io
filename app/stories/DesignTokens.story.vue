<script setup lang="ts">
import { colors, spaces } from './design-tokens.data'
</script>

<template>
  <Story
    title="Foundations/Tokens"
    :layout="{ type: 'single' }"
  >
    <Variant title="Color roles">
      <div class="flex flex-wrap gap-4 p-6">
        <div
          v-for="color of colors"
          :key="color.token"
          class="w-40"
        >
          <div
            class="h-16 border-2 border-solid border-ink"
            :style="{ backgroundColor: color.value }"
          />
          <div class="mt-1 text-sm font-bold">
            {{ color.name }}
          </div>
          <div class="text-xs text-muted">
            {{ color.token }}
          </div>
        </div>
      </div>
    </Variant>

    <Variant title="Type scale">
      <div class="flex flex-col gap-3 p-6">
        <div class="text-display">
          Display 96
        </div>
        <div class="text-4xl">
          Heading 48
        </div>
        <div class="text-3xl">
          Heading 32
        </div>
        <div class="text-2xl">
          Heading 24
        </div>
        <div class="text-xl font-bold">
          Title 20
        </div>
        <div class="text-lg">
          Lead 18
        </div>
        <div class="text-base">
          Body 16
        </div>
        <div class="text-sm text-muted">
          Small 14
        </div>
        <div class="text-xs text-muted">
          Caption 12
        </div>
      </div>
    </Variant>

    <Variant title="Spacing">
      <div class="flex flex-col gap-2 p-6">
        <div
          v-for="space of spaces"
          :key="space.token"
          class="flex items-center gap-3"
        >
          <div
            class="h-4 bg-accent"
            :style="{ width: space.value }"
          />
          <span class="text-sm text-muted">{{ space.token }}</span>
        </div>
      </div>
    </Variant>
  </Story>
</template>
