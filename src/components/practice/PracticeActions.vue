<script setup>
/** Buttons under the exercise. Leave out `skipLabel` to hide "Skip". */
defineProps({
  skipLabel: { type: String, default: '' },
  restartLabel: { type: String, default: '↻ Restart round' },
})
const emit = defineEmits(['reveal', 'skip', 'restart'])
</script>

<template>
  <div class="mt-1.5 flex justify-center gap-2">
    <button class="btn" @click="emit('reveal')">Show answer</button>
    <button v-if="skipLabel" class="btn" @click="emit('skip')">{{ skipLabel }}</button>
    <button class="btn" @click="emit('restart')">{{ restartLabel }}</button>
  </div>
</template>
