<script setup>
import { computed } from 'vue'
import { isBlackKey, pitchClassOfMidi } from '@/music/notes'

/**
 * Clickable piano keyboard.
 * - `marks`: { midi: 'good' | 'bad' | 'hint' } colours keys
 * - `fingers`: { midi: { finger, active } } shows finger numbers in circles
 */
const props = defineProps({
  low: { type: Number, required: true },
  high: { type: Number, required: true },
  showNames: { type: Boolean, default: true },
  marks: { type: Object, default: () => ({}) },
  fingers: { type: Object, default: () => ({}) },
})
const emit = defineEmits(['press'])

const WHITE = { width: 26, height: 120 }
const BLACK = { width: 16, height: 76 }
const MIDDLE_C = 60

// Start and end on white keys
const first = computed(() => (isBlackKey(props.low) ? props.low - 1 : props.low))
const last = computed(() => (isBlackKey(props.high) ? props.high + 1 : props.high))

const keys = computed(() => {
  const whites = []
  const blacks = []
  let x = 0
  for (let midi = first.value; midi <= last.value; midi++) {
    if (isBlackKey(midi)) {
      blacks.push({ midi, x: x - BLACK.width / 2, centerX: x, black: true })
    } else {
      const isC = midi % 12 === 0
      whites.push({
        midi,
        x,
        centerX: x + WHITE.width / 2,
        black: false,
        label: isC ? `C${midi / 12 - 1}` : pitchClassOfMidi(midi),
        isC,
      })
      x += WHITE.width
    }
  }
  return { whites, blacks, totalWidth: x }
})

const fingerBadges = computed(() =>
  [...keys.value.whites, ...keys.value.blacks]
    .filter((key) => props.fingers[key.midi])
    .map((key) => ({
      ...key,
      ...props.fingers[key.midi],
      cy: key.black ? BLACK.height - 14 : WHITE.height - 44,
      r: key.black ? 7 : 9,
    })),
)

const KEY_FILL = { good: 'var(--good)', bad: 'var(--bad)', hint: 'var(--hint)' }
const fillFor = (key) => KEY_FILL[props.marks[key.midi]] ?? (key.black ? 'var(--key-black)' : 'var(--key-white)')
</script>

<template>
  <svg
    :viewBox="`-1 -1 ${keys.totalWidth + 2} ${WHITE.height + 2}`"
    class="block max-h-[18vh] w-full touch-manipulation select-none"
  >
    <g v-for="key in keys.whites" :key="key.midi">
      <rect
        :x="key.x"
        y="0"
        :width="WHITE.width"
        :height="WHITE.height"
        rx="3"
        :fill="fillFor(key)"
        stroke="#999"
        class="cursor-pointer transition-colors duration-75"
        @pointerdown.prevent="emit('press', key.midi)"
      />
      <text
        v-if="showNames"
        :x="key.centerX"
        :y="WHITE.height - 8"
        text-anchor="middle"
        font-size="10"
        :font-weight="key.isC ? 700 : 400"
        :fill="key.isC ? '#333' : '#777'"
        class="pointer-events-none"
      >{{ key.label }}</text>
      <circle
        v-if="key.midi === MIDDLE_C"
        :cx="key.centerX"
        :cy="WHITE.height - 26"
        r="3"
        fill="var(--accent)"
        class="pointer-events-none"
      />
    </g>
    <rect
      v-for="key in keys.blacks"
      :key="key.midi"
      :x="key.x"
      y="0"
      :width="BLACK.width"
      :height="BLACK.height"
      rx="2"
      :fill="fillFor(key)"
      stroke="#000"
      class="cursor-pointer transition-colors duration-75"
      @pointerdown.prevent="emit('press', key.midi)"
    />
    <g v-for="badge in fingerBadges" :key="`f${badge.midi}`" class="pointer-events-none">
      <circle
        :cx="badge.centerX"
        :cy="badge.cy"
        :r="badge.r"
        :fill="badge.active ? 'var(--accent)' : badge.black ? '#fff' : 'var(--accent-soft)'"
        stroke="var(--accent)"
        stroke-width="1.2"
      />
      <text
        :x="badge.centerX"
        :y="badge.cy + 4"
        text-anchor="middle"
        :font-size="badge.black ? 10 : 12"
        font-weight="700"
        :fill="badge.active ? '#fff' : 'var(--accent)'"
      >{{ badge.finger }}</text>
    </g>
  </svg>
</template>
