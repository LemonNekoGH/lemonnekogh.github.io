<script setup lang="ts">
import BaseButton from '~/components/BaseButton.vue'
</script>

<template>
  <Story
    title="Components/BaseButton"
    :layout="{ type: 'single' }"
  >
    <Variant title="Variants">
      <div class="flex flex-wrap items-center gap-3 p-6">
        <BaseButton variant="primary">
          Primary
        </BaseButton>
        <BaseButton variant="secondary">
          Secondary
        </BaseButton>
        <BaseButton variant="ghost">
          Ghost
        </BaseButton>
      </div>
    </Variant>
    <Variant title="Sizes">
      <div class="flex flex-wrap items-center gap-3 p-6">
        <BaseButton size="sm">
          Small
        </BaseButton>
        <BaseButton size="md">
          Medium
        </BaseButton>
      </div>
    </Variant>
    <Variant title="Disabled">
      <div class="p-6">
        <BaseButton disabled>
          Disabled
        </BaseButton>
      </div>
    </Variant>
  </Story>
</template>
