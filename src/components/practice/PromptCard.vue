<script setup>
/** The main card: a small heading, an instruction, and the exercise in the default slot. */
defineProps({
  heading: { type: String, default: '' },
  instruction: { type: String, default: '' },
})
</script>

<template>
  <div class="panel relative flex min-h-0 flex-1 flex-col text-center">
    <p class="text-sm text-muted">{{ heading }}</p>
    <p class="mt-0.5 mb-1 text-lg">{{ instruction }}</p>
    <slot />
    <!-- overlays such as the round result -->
    <slot name="overlay" />
  </div>
</template>
