<script setup>
/**
 * The list of levels / exercises in the sidebar.
 * items: [{ title, note, icon, done?, group? }] — `group` starts a new heading.
 */
defineProps({
  items: { type: Array, required: true },
  currentIndex: { type: Number, required: true },
})
const emit = defineEmits(['select'])
</script>

<template>
  <ul class="flex flex-col gap-1">
    <template v-for="(item, index) in items" :key="index">
      <li v-if="item.group" class="mt-2 mb-0.5 ml-2 text-[11px] tracking-wider text-muted uppercase">
        {{ item.group }}
      </li>
      <li>
        <button
          class="flex w-full cursor-pointer items-start gap-2 rounded-lg border px-2 py-1.5 text-left hover:bg-accent-soft"
          :class="index === currentIndex ? 'border-accent bg-accent-soft' : 'border-transparent'"
          @click="emit('select', index)"
        >
          <span class="w-4.5 shrink-0 text-center" :class="item.done ? 'text-good' : 'text-muted'">{{ item.icon }}</span>
          <span>
            <span class="block text-sm">{{ item.title }}</span>
            <span class="block text-xs text-muted">{{ item.note }}</span>
          </span>
        </button>
      </li>
    </template>
  </ul>
</template>
