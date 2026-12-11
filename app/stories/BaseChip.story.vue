<script setup lang="ts">
import BaseChip from '~/components/BaseChip.vue'
</script>

<template>
  <Story
    title="Components/BaseChip"
    :layout="{ type: 'single' }"
  >
    <Variant title="States">
      <div class="flex flex-wrap items-center gap-3 p-6">
        <BaseChip>Default</BaseChip>
        <BaseChip active>
          Active
        </BaseChip>
        <BaseChip color="#007f33">
          Colored
        </BaseChip>
        <BaseChip
          to="/tags/Vue"
          color="#007f33"
        >
          Link
        </BaseChip>
      </div>
    </Variant>
    <Variant title="Long label">
      <div class="p-6">
        <BaseChip>一个很长的标签名称，用来检查换行和间距</BaseChip>
      </div>
    </Variant>
  </Story>
</template>
