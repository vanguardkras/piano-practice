<script setup>
import { computed } from 'vue'
import KeyboardPanel from '@/components/keyboard/KeyboardPanel.vue'
import LevelList from '@/components/layout/LevelList.vue'
import PracticeLayout from '@/components/layout/PracticeLayout.vue'
import FeedbackLine from '@/components/practice/FeedbackLine.vue'
import NoteNameCard from '@/components/practice/NoteNameCard.vue'
import PracticeActions from '@/components/practice/PracticeActions.vue'
import PromptCard from '@/components/practice/PromptCard.vue'
import ResultOverlay from '@/components/practice/ResultOverlay.vue'
import StatsPanel from '@/components/practice/StatsPanel.vue'
import MusicStaff from '@/components/staff/MusicStaff.vue'
import { useNoteExercise } from '@/composables/useNoteExercise'
import { usePracticeModes } from '@/composables/usePracticeModes'
import { ACCURACY_GOAL, ROUND_SIZE } from '@/practice/rounds'
import { useProgressStore } from '@/stores/progress'

/** "Read notes" (a note on the staff) and "Find keys" (a note name). */
const props = defineProps({
  mode: { type: String, required: true }, // 'read' | 'find'
})

const progress = useProgressStore()
const { nextMode, goTo } = usePracticeModes()
const {
  levels, levelIndex, level, question, currentNote, feedback, wrongGuess, flash, keyMarks,
  score, showResult, session, troubleNotes, nameOf, selectLevel, startRound, revealAnswer, skip,
} = useNoteExercise(props.mode)

const isReadMode = props.mode === 'read'
const percent = (fraction) => `${Math.round(fraction * 100)}%`

// ---- sidebar ----
const levelItems = computed(() =>
  levels.map((lvl, i) => {
    const passed = !!progress.passedLevels[lvl.id]
    return { title: lvl.title, note: lvl.note, done: passed, icon: passed ? '✓' : i === levelIndex.value ? '▶' : i + 1 }
  }),
)

// ---- prompt ----
const heading = computed(
  () =>
    `Level ${levelIndex.value + 1}: ${level.value.title} · round of ${ROUND_SIZE} notes, ` +
    `pass with ${percent(ACCURACY_GOAL)} right on first try and ≤ ${score.value.goalSeconds}s per note`,
)
const instruction = computed(() => {
  if (!isReadMode) return 'Find and play this key'
  return level.value.phrase ? 'Play these notes from left to right' : 'Play this note'
})
const promptName = computed(() => (question.value ? nameOf(question.value.notes[0]) : ''))

// ---- stats ----
const meters = computed(() => {
  const s = score.value
  return [
    { label: 'Round progress', detail: 'notes in this round', value: `${Math.min(s.count, ROUND_SIZE)} / ${ROUND_SIZE}`, fraction: s.count / ROUND_SIZE, ok: s.finished },
    { label: 'Accuracy (first try)', detail: `goal ${percent(ACCURACY_GOAL)}`, value: s.count ? percent(s.accuracy) : '–', fraction: s.accuracy / ACCURACY_GOAL, ok: s.accuracyOk },
    {
      label: 'Speed (median)',
      detail: `goal ≤ ${s.goalSeconds}s${level.value.phrase ? '/note' : ''}`,
      value: s.typicalSeconds === null ? '–' : `${s.typicalSeconds.toFixed(1)}s`,
      fraction: s.typicalSeconds === null ? 0 : s.goalSeconds / s.typicalSeconds,
      ok: s.speedOk,
    },
  ]
})
const sessionText = computed(() => `This session: ${session.right}/${session.total} first-try · streak ${session.streak}`)
const troubleText = computed(() => (troubleNotes.value.length ? `Practice more: ${troubleNotes.value.join(', ')}` : ''))

// ---- end of round ----
const result = computed(() => {
  if (!showResult.value) return null
  const s = score.value
  const checks = [
    { ok: s.accuracyOk, text: `Right on first try: ${percent(s.accuracy)} (need ${percent(ACCURACY_GOAL)})` },
    { ok: s.speedOk, text: `Typical answer time: ${s.typicalSeconds?.toFixed(1) ?? '–'}s (need ${s.goalSeconds}s or less)` },
  ]
  const playAgain = { label: '↻ Play this level again', onClick: startRound }

  if (s.passed) {
    const next = levels[levelIndex.value + 1]
    return {
      title: '🎉 Level passed!',
      checks,
      message: next ? `Next up: “${next.title}”` : 'That was the last level in this mode!',
      actions: [
        next
          ? { label: 'Next level →', primary: true, onClick: () => selectLevel(levelIndex.value + 1) }
          : { label: `Switch to ${nextMode.value.label} →`, primary: true, onClick: () => goTo(nextMode.value) },
        playAgain,
      ],
    }
  }
  return {
    title: 'Round finished, not passed yet',
    checks,
    message: 'Have another go. Slow notes and mistakes come up more often, so you practise exactly what you need.',
    actions: [
      { label: '↻ Try again', primary: true, onClick: startRound },
      ...(levelIndex.value > 0 ? [{ label: '← Easier level', onClick: () => selectLevel(levelIndex.value - 1) }] : []),
    ],
  }
})
</script>

<template>
  <PracticeLayout>
    <template #sidebar>
      <LevelList :items="levelItems" :current-index="levelIndex" @select="selectLevel" />
    </template>

    <PromptCard :heading="heading" :instruction="instruction">
      <div v-if="question && isReadMode" class="min-h-0 flex-1">
        <MusicStaff
          :staff="level.staff"
          :notes="question.notes"
          :current-column="question.position"
          :flash="flash"
          :wrong-guess="wrongGuess"
        />
      </div>
      <NoteNameCard
        v-else-if="question"
        :name="promptName"
        :caption="level.octave ? 'exact octave' : 'any octave'"
        :done="!currentNote"
      />
      <FeedbackLine v-bind="feedback" />
      <PracticeActions skip-label="Skip" @reveal="revealAnswer" @skip="skip" @restart="startRound" />

      <template #overlay>
        <ResultOverlay v-if="result" v-bind="result" />
      </template>
    </PromptCard>

    <StatsPanel :meters="meters" :footer="sessionText" :footer-right="troubleText" />
    <KeyboardPanel :marks="keyMarks" />
  </PracticeLayout>
</template>
