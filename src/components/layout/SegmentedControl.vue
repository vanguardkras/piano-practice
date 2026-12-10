<script setup>
/** A row of buttons where one is selected. options: [{ value, label }] */
defineProps({
  options: { type: Array, required: true },
  modelValue: { type: [String, Number], required: true },
})
const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <div class="flex gap-1.5">
    <button
      v-for="option in options"
      :key="option.value"
      class="flex-1 cursor-pointer rounded-lg border px-2 py-1.5 text-sm"
      :class="option.value === modelValue ? 'border-accent bg-accent text-white' : 'border-line'"
      @click="emit('update:modelValue', option.value)"
    >
      {{ option.label }}
    </button>
  </div>
</template>
