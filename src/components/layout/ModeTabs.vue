<script setup>
import { usePracticeModes } from '@/composables/usePracticeModes'

const { modes } = usePracticeModes()
</script>

<template>
  <nav class="flex gap-1.5">
    <RouterLink
      v-for="mode in modes"
      :key="mode.name"
      :to="mode.path"
      class="flex-1 rounded-lg border border-line px-1 py-2 text-center text-[13px] whitespace-nowrap"
      active-class="!border-accent bg-accent text-white"
    >
      {{ mode.label }}
    </RouterLink>
  </nav>
</template>
