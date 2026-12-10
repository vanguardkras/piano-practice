<script setup>
import { computed } from 'vue'
import { KEY_SIGNATURE_D, LINE_GAP, staffFrame, staffY, stemGoesUp } from '@/music/staff'
import { keySignatureOrder } from '@/music/scales'
import AccidentalSign from './AccidentalSign.vue'
import ClefSign from './ClefSign.vue'
import StaffNote from './StaffNote.vue'

/**
 * Draws a staff (treble, bass or grand) with notes on it.
 *
 * Notes may carry:
 *   - `column`: horizontal slot; notes sharing a column are played together (default: their index)
 *   - `done`: already played (drawn in green-grey)
 *   - `finger`: finger number, shown when `showFingers` is on
 *   - `label`: text shown in the finger row (always), e.g. the note name
 *
 * - `layout`: 'centered' (a few notes in the middle) or 'even' (many notes spread evenly)
 * - `currentColumn` highlights the column to play next
 * - `flash` colours one column: { column, kind: 'good' }
 * - `wrongGuess` draws the key you played by mistake in red, next to a single target note
 * - `signature` ({ letter: acc }) draws a key signature; notes then only show accidentals that differ from it
 */
const props = defineProps({
  staff: { type: String, required: true },
  notes: { type: Array, required: true },
  layout: { type: String, default: 'centered' },
  currentColumn: { type: Number, default: -1 },
  flash: { type: Object, default: null },
  wrongGuess: { type: Object, default: null },
  signature: { type: Object, default: null },
  showFingers: { type: Boolean, default: false },
})

const CENTERED_WIDTH = 420
const COLUMN_SPACING = 34
const KEY_SIGNATURE_X = 66
const KEY_SIGNATURE_SPACING = 11
const STEM_LENGTH = 36

const frame = computed(() => staffFrame(props.staff))
const clefs = computed(() => Object.keys(frame.value.tops))
const yOf = (clef, d) => staffY(frame.value.tops, clef, d)
const staffTop = computed(() => Math.min(...Object.values(frame.value.tops)))
const staffBottom = computed(() => Math.max(...Object.values(frame.value.tops)) + 4 * LINE_GAP)

const placedNotes = computed(() => props.notes.map((note, i) => ({ ...note, column: note.column ?? i })))
const columnCount = computed(() => Math.max(0, ...placedNotes.value.map((n) => n.column)) + 1)

const keySignature = computed(() => (props.signature ? keySignatureOrder(props.signature) : { acc: 0, letters: [] }))

// Horizontal layout
const firstColumnX = computed(() => KEY_SIGNATURE_X + 30 + keySignature.value.letters.length * KEY_SIGNATURE_SPACING)
const width = computed(() =>
  props.layout === 'even' ? firstColumnX.value + columnCount.value * COLUMN_SPACING : CENTERED_WIDTH,
)
function columnX(column) {
  if (props.layout === 'even') return firstColumnX.value + column * COLUMN_SPACING
  if (columnCount.value === 1) return 235
  return 145 + column * ((CENTERED_WIDTH - 150) / columnCount.value)
}

function keySignatureSigns(clef) {
  const { acc, letters } = keySignature.value
  return letters.map((_, i) => ({
    x: KEY_SIGNATURE_X + i * KEY_SIGNATURE_SPACING,
    y: yOf(clef, KEY_SIGNATURE_D[clef][acc][i]),
    type: acc,
  }))
}

function noteColor(note) {
  if (props.flash?.column === note.column && props.flash.kind === 'good') return 'var(--good)'
  if (note.done || (props.currentColumn >= 0 && note.column < props.currentColumn)) return 'var(--done)'
  return 'var(--staff)'
}

/** Which accidental to print: with a key signature only the ones that differ from it. */
function accidentalFor(note) {
  if (!props.signature) return note.acc || null
  const expected = props.signature[note.letter] ?? 0
  return note.acc !== expected ? note.acc : null
}

const showCursor = computed(
  () => columnCount.value > 1 && props.currentColumn >= 0 && props.currentColumn < columnCount.value,
)
const cursorHalfWidth = computed(() => (props.layout === 'even' ? 15 : 22))

// ---- finger numbers: one row above the music; on the grand staff the left hand's row goes below ----
const fingersBelow = (note) => props.staff === 'grand' && note.clef === 'bass'
const noteTop = (note) => yOf(note.clef, note.d) - (stemGoesUp(note) ? STEM_LENGTH : 8)
const noteBottom = (note) => yOf(note.clef, note.d) + (stemGoesUp(note) ? 8 : STEM_LENGTH)

const fingerRowAbove = computed(() => {
  const tops = placedNotes.value.filter((n) => !fingersBelow(n)).map(noteTop)
  return Math.max(14, Math.min(staffTop.value - 14, ...tops) - 8)
})
const fingerRowBelow = computed(() => {
  const bottoms = placedNotes.value.filter(fingersBelow).map(noteBottom)
  return Math.max(staffBottom.value + 22, ...bottoms.map((b) => b + 18))
})
// A note's `label` (e.g. a note name in the tips) is always shown; finger numbers only with `showFingers`
const labelOf = (note) => note.label ?? (props.showFingers ? note.finger : null)
const fingerLabels = computed(() =>
  placedNotes.value
    .filter((note) => labelOf(note))
    .map((note) => ({
      x: columnX(note.column),
      y: fingersBelow(note) ? fingerRowBelow.value : fingerRowAbove.value,
      finger: labelOf(note),
      current: note.column === props.currentColumn && !note.done,
    })),
)

// Make room for the left hand's finger row if it falls below the drawing
const height = computed(() =>
  fingerLabels.value.some((label) => label.y > frame.value.height - 6)
    ? fingerRowBelow.value + 8
    : frame.value.height,
)
</script>

<template>
  <svg :viewBox="`0 0 ${width} ${height}`" class="block h-full w-full">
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

    <!-- highlight behind the column to play next -->
    <rect
      v-if="showCursor"
      :x="columnX(currentColumn) - cursorHalfWidth"
      :y="staffTop - 30"
      :width="cursorHalfWidth * 2"
      :height="staffBottom - staffTop + 60"
      rx="8"
      fill="var(--accent-soft)"
    />

    <StaffNote
      v-for="(note, i) in placedNotes"
      :key="i"
      :note="note"
      :x="columnX(note.column)"
      :y-of="yOf"
      :color="noteColor(note)"
      :accidental="accidentalFor(note)"
    />

    <StaffNote
      v-if="wrongGuess && columnCount === 1"
      :note="wrongGuess"
      :x="columnX(0) + 34"
      :y-of="yOf"
      color="var(--bad)"
      :opacity="0.55"
      :accidental="wrongGuess.acc || null"
    />

    <text
      v-for="(label, i) in fingerLabels"
      :key="`f${i}`"
      :x="label.x"
      :y="label.y"
      text-anchor="middle"
      font-size="14"
      font-weight="700"
      :fill="label.current ? 'var(--accent)' : 'var(--muted)'"
    >{{ label.finger }}</text>
  </svg>
</template>
