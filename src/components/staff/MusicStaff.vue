<script setup>
import { computed } from 'vue'
import { KEY_SIGNATURE_D, LINE_GAP, staffFrame, staffY, stemGoesUp } from '@/music/staff'
import { keySignatureOrder } from '@/music/scales'
import AccidentalSign from './AccidentalSign.vue'
import ClefSign from './ClefSign.vue'
import StaffNote from './StaffNote.vue'

/**
 * Draws a staff (treble, bass or grand) with notes on it.
 * - `currentIndex` highlights the note to play next (when there are several)
 * - `flash` colours one note: { index, kind: 'good' }
 * - `wrongGuess` draws the note you played by mistake in red, next to the target
 * - `signature` ({ letter: acc }) draws a key signature; notes then only show accidentals that differ from it
 * - `fingers` prints a finger number above each note
 */
const props = defineProps({
  staff: { type: String, required: true },
  notes: { type: Array, required: true },
  currentIndex: { type: Number, default: -1 },
  flash: { type: Object, default: null },
  wrongGuess: { type: Object, default: null },
  signature: { type: Object, default: null },
  fingers: { type: Array, default: null },
})

const SINGLE_WIDTH = 420
const SCALE_NOTE_SPACING = 34
const KEY_SIGNATURE_X = 66
const KEY_SIGNATURE_SPACING = 11

const frame = computed(() => staffFrame(props.staff))
const clefs = computed(() => Object.keys(frame.value.tops))
const yOf = (clef, d) => staffY(frame.value.tops, clef, d)
const staffTop = computed(() => Math.min(...Object.values(frame.value.tops)))
const staffBottom = computed(() => Math.max(...Object.values(frame.value.tops)) + 4 * LINE_GAP)

const keySignature = computed(() => (props.signature ? keySignatureOrder(props.signature) : { acc: 0, letters: [] }))
const isScaleLayout = computed(() => !!props.signature)

// Horizontal layout: scales get even spacing after the key signature; others are centred
const firstNoteX = computed(() => KEY_SIGNATURE_X + 30 + keySignature.value.letters.length * KEY_SIGNATURE_SPACING)
const width = computed(() =>
  isScaleLayout.value ? firstNoteX.value + props.notes.length * SCALE_NOTE_SPACING : SINGLE_WIDTH,
)
const noteXs = computed(() => {
  const count = props.notes.length
  if (isScaleLayout.value) return props.notes.map((_, i) => firstNoteX.value + i * SCALE_NOTE_SPACING)
  if (count === 1) return [235]
  return props.notes.map((_, i) => 145 + i * ((SINGLE_WIDTH - 150) / count))
})

function keySignatureSigns(clef) {
  const { acc, letters } = keySignature.value
  return letters.map((_, i) => ({
    x: KEY_SIGNATURE_X + i * KEY_SIGNATURE_SPACING,
    y: yOf(clef, KEY_SIGNATURE_D[clef][acc][i]),
    type: acc,
  }))
}

function noteColor(index) {
  if (props.flash?.index === index && props.flash.kind === 'good') return 'var(--good)'
  if (props.currentIndex >= 0 && index < props.currentIndex) return 'var(--done)'
  return 'var(--staff)'
}

/** Which accidental to print: with a key signature only the ones that differ from it. */
function accidentalFor(note) {
  if (!props.signature) return note.acc || null
  const expected = props.signature[note.letter] ?? 0
  return note.acc !== expected ? note.acc : null
}

const showCursor = computed(() => props.notes.length > 1 && props.currentIndex >= 0 && props.currentIndex < props.notes.length)
const cursorHalfWidth = computed(() => (isScaleLayout.value ? 15 : 22))

// Finger numbers sit in one row above the highest note or stem
const fingerRowY = computed(() => {
  const tops = props.notes.map((note) => yOf(note.clef, note.d) - (stemGoesUp(note) ? 36 : 8))
  return Math.max(14, Math.min(staffTop.value - 14, ...tops) - 8)
})

const wrongGuessX = computed(() => noteXs.value[0] + 34)
</script>

<template>
  <svg :viewBox="`0 0 ${width} ${frame.height}`" class="block h-full w-full">
    <!-- staves, clefs, key signatures -->
    <g v-for="clef in clefs" :key="clef">
      <line
        v-for="i in 5"
        :key="i"
        x1="8"
        :x2="width - 8"
        :y1="frame.tops[clef] + (i - 1) * LINE_GAP"
        :y2="frame.tops[clef] + (i - 1) * LINE_GAP"
        stroke="var(--staff)"
        stroke-width="1.2"
      />
      <ClefSign :clef="clef" :top="frame.tops[clef]" />
      <AccidentalSign v-for="(sign, i) in keySignatureSigns(clef)" :key="i" v-bind="sign" />
    </g>

    <!-- grand staff brace + bar lines -->
    <template v-if="staff === 'grand'">
      <line x1="8" x2="8" :y1="staffTop" :y2="staffBottom" stroke="var(--staff)" stroke-width="1.6" />
      <path
        :d="`M4 ${staffTop} q-8 ${(staffBottom - staffTop) / 4} 0 ${(staffBottom - staffTop) / 2} q-8 ${(staffBottom - staffTop) / 4} 0 ${(staffBottom - staffTop) / 2}`"
        fill="none"
        stroke="var(--staff)"
        stroke-width="2.2"
      />
    </template>
    <line :x1="width - 8" :x2="width - 8" :y1="staffTop" :y2="staffBottom" stroke="var(--staff)" stroke-width="1.6" />

    <!-- highlight behind the note to play next -->
    <rect
      v-if="showCursor"
      :x="noteXs[currentIndex] - cursorHalfWidth"
      :y="staffTop - 30"
      :width="cursorHalfWidth * 2"
      :height="staffBottom - staffTop + 60"
      rx="8"
      fill="var(--accent-soft)"
    />

    <StaffNote
      v-for="(note, i) in notes"
      :key="i"
      :note="note"
      :x="noteXs[i]"
      :y-of="yOf"
      :color="noteColor(i)"
      :accidental="accidentalFor(note)"
    />

    <StaffNote
      v-if="wrongGuess && notes.length === 1"
      :note="wrongGuess"
      :x="wrongGuessX"
      :y-of="yOf"
      color="var(--bad)"
      :opacity="0.55"
      :accidental="wrongGuess.acc || null"
    />

    <template v-if="fingers">
      <text
        v-for="(finger, i) in fingers"
        :key="`f${i}`"
        :x="noteXs[i]"
        :y="fingerRowY"
        text-anchor="middle"
        font-size="14"
        font-weight="700"
        :fill="i === currentIndex ? 'var(--accent)' : 'var(--muted)'"
      >{{ finger }}</text>
    </template>
  </svg>
</template>
