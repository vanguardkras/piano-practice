<script setup>
/** One line of feedback under the exercise. kind: 'good' | 'bad' | 'info' */
defineProps({
  text: { type: String, default: '' },
  kind: { type: String, default: '' },
})

const COLOR = { good: 'text-good font-semibold', bad: 'text-bad font-semibold', info: 'text-muted' }
</script>

<template>
  <p class="min-h-8 text-xl" :class="COLOR[kind]">{{ text }}</p>
</template>
