<script setup>
import { computed } from 'vue'
import { ledgerLines, stemGoesUp } from '@/music/staff'
import AccidentalSign from './AccidentalSign.vue'

/** One quarter note: ledger lines, head, stem and (optionally) an accidental. */
const props = defineProps({
  note: { type: Object, required: true },
  x: { type: Number, required: true },
  yOf: { type: Function, required: true }, // (clef, d) → y
  color: { type: String, default: 'var(--staff)' },
  opacity: { type: Number, default: 1 },
  accidental: { type: Number, default: null }, // 1 | -1 | 0 (natural) | null (none)
})

const STEM_LENGTH = 36
const y = computed(() => props.yOf(props.note.clef, props.note.d))
const ledgerYs = computed(() => ledgerLines(props.note).map((d) => props.yOf(props.note.clef, d)))
const stemUp = computed(() => stemGoesUp(props.note))
</script>

<template>
  <g :opacity="opacity">
    <line
      v-for="ly in ledgerYs"
      :key="ly"
      :x1="x - 13"
      :x2="x + 13"
      :y1="ly"
      :y2="ly"
      :stroke="color"
      stroke-width="1.4"
    />
    <ellipse :cx="x" :cy="y" rx="7.4" ry="5.3" :transform="`rotate(-20 ${x} ${y})`" :fill="color" />
    <line
      v-if="stemUp"
      :x1="x + 6.6"
      :x2="x + 6.6"
      :y1="y - 1"
      :y2="y - STEM_LENGTH"
      :stroke="color"
      stroke-width="1.5"
    />
    <line v-else :x1="x - 6.6" :x2="x - 6.6" :y1="y + 1" :y2="y + STEM_LENGTH" :stroke="color" stroke-width="1.5" />
    <AccidentalSign v-if="accidental !== null" :type="accidental" :x="x - 21" :y="y" :color="color" />
  </g>
</template>
