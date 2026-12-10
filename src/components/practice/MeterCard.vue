<script setup>
/** A labelled number with a progress bar. `fraction` is 0..1; `ok` turns the bar green. */
defineProps({
  label: { type: String, required: true },
  detail: { type: String, default: '' },
  value: { type: String, required: true },
  fraction: { type: Number, default: 0 },
  ok: { type: Boolean, default: false },
})
</script>

<template>
  <div>
    <div class="flex justify-between gap-2 text-xs text-muted">
      <span>{{ label }}</span>
      <span class="text-right">{{ detail }}</span>
    </div>
    <div class="text-lg font-semibold">{{ value }}</div>
    <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-line">
      <div
        class="h-full transition-all duration-300"
        :class="ok ? 'bg-good' : 'bg-accent'"
        :style="{ width: `${Math.max(0, Math.min(fraction, 1)) * 100}%` }"
      />
    </div>
  </div>
</template>
