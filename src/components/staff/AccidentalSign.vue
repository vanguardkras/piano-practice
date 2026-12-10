<script setup>
/** A sharp (1), flat (-1) or natural (0) sign centred at (x, y), drawn with plain SVG lines. */
defineProps({
  type: { type: Number, required: true },
  x: { type: Number, required: true },
  y: { type: Number, required: true },
  color: { type: String, default: 'var(--staff)' },
})
</script>

<template>
  <g v-if="type === 1" :stroke="color">
    <line :x1="x - 2.5" :x2="x - 2.5" :y1="y - 11" :y2="y + 13" stroke-width="1.3" />
    <line :x1="x + 2.5" :x2="x + 2.5" :y1="y - 13" :y2="y + 11" stroke-width="1.3" />
    <line :x1="x - 6" :x2="x + 6" :y1="y - 2" :y2="y - 6" stroke-width="3" />
    <line :x1="x - 6" :x2="x + 6" :y1="y + 6" :y2="y + 2" stroke-width="3" />
  </g>
  <g v-else-if="type === -1">
    <line :x1="x - 3" :x2="x - 3" :y1="y - 17" :y2="y + 5" :stroke="color" stroke-width="1.4" />
    <path
      :d="`M${x - 3} ${y + 5} C ${x + 8} ${y - 1}, ${x + 6} ${y - 8}, ${x - 3} ${y - 2}`"
      fill="none"
      :stroke="color"
      stroke-width="2.2"
    />
  </g>
  <g v-else :stroke="color">
    <line :x1="x - 3" :x2="x - 3" :y1="y - 12" :y2="y + 4" stroke-width="1.3" />
    <line :x1="x + 3" :x2="x + 3" :y1="y - 4" :y2="y + 12" stroke-width="1.3" />
    <line :x1="x - 3" :x2="x + 3" :y1="y - 2" :y2="y - 4" stroke-width="2.6" />
    <line :x1="x - 3" :x2="x + 3" :y1="y + 4" :y2="y + 2" stroke-width="2.6" />
  </g>
</template>
