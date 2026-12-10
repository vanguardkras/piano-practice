<script setup>
/** The result of the last finished run: green when it was clean, red when it wasn't. */
defineProps({
  text: { type: String, default: '' },
  clean: { type: Boolean, default: false },
})
</script>

<template>
  <p class="min-h-6 font-semibold" :class="clean ? 'text-good' : 'text-bad'">{{ text }}</p>
</template>
