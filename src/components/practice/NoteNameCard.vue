<script setup>
/** A big note name for the "Find keys" mode. */
defineProps({
  name: { type: String, required: true },
  caption: { type: String, default: '' },
  done: { type: Boolean, default: false },
})
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col items-center justify-center">
    <span
      class="text-[clamp(72px,20vh,220px)] leading-none font-bold tracking-wide"
      :class="{ 'text-good': done }"
    >{{ name }}</span>
    <span class="mt-2 text-2xl text-muted">{{ caption }}</span>
  </div>
</template>
