<script setup>
/**
 * Covers the exercise card at the end of a round.
 * - `checks`: [{ ok, text }] shown with ✅ / ❌
 * - `actions`: [{ label, primary?, onClick }]
 */
defineProps({
  title: { type: String, required: true },
  checks: { type: Array, default: () => [] },
  message: { type: String, default: '' },
  actions: { type: Array, default: () => [] },
})
</script>

<template>
  <div class="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-xl bg-panel p-5">
    <h2 class="text-2xl font-bold">{{ title }}</h2>
    <ul class="text-lg leading-8">
      <li v-for="check in checks" :key="check.text">{{ check.ok ? '✅' : '❌' }} {{ check.text }}</li>
    </ul>
    <p v-if="message" class="max-w-xl text-muted">{{ message }}</p>
    <div class="flex gap-2">
      <button
        v-for="action in actions"
        :key="action.label"
        class="btn"
        :class="{ 'btn-primary': action.primary }"
        @click="action.onClick"
      >
        {{ action.label }}
      </button>
    </div>
  </div>
</template>
