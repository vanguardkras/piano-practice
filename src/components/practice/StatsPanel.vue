<script setup>
import MeterCard from './MeterCard.vue'

/** Three meters plus a footer line. `meters`: props for <MeterCard>. */
defineProps({
  meters: { type: Array, required: true },
  footer: { type: String, default: '' },
  footerRight: { type: String, default: '' },
})
</script>

<template>
  <div class="panel shrink-0 py-2.5">
    <div class="grid gap-3 sm:grid-cols-3">
      <MeterCard v-for="meter in meters" :key="meter.label" v-bind="meter" />
    </div>
    <div class="mt-2.5 flex flex-wrap justify-between gap-2 text-sm text-muted">
      <span>{{ footer }}</span>
      <span>{{ footerRight }}</span>
    </div>
  </div>
</template>
