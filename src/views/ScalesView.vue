<script setup>
import { computed } from 'vue'
import KeyboardPanel from '@/components/keyboard/KeyboardPanel.vue'
import LevelList from '@/components/layout/LevelList.vue'
import PracticeLayout from '@/components/layout/PracticeLayout.vue'
import SegmentedControl from '@/components/layout/SegmentedControl.vue'
import FeedbackLine from '@/components/practice/FeedbackLine.vue'
import PracticeActions from '@/components/practice/PracticeActions.vue'
import PromptCard from '@/components/practice/PromptCard.vue'
import StatsPanel from '@/components/practice/StatsPanel.vue'
import MusicStaff from '@/components/staff/MusicStaff.vue'
import { useScaleExercise } from '@/composables/useScaleExercise'
import { useProgressStore } from '@/stores/progress'
import { useSettingsStore } from '@/stores/settings'

/** Scales: pick a scale and a hand; the scale repeats forever and every run is scored. */
const settings = useSettingsStore()
const progress = useProgressStore()
const {
  exercises, exerciseIndex, exercise, clef, scale, fingers, keySignatureText, stats, position,
  feedback, runSummary, flash, keyMarks, keyFingers, selectExercise, setHand, restart, revealAnswer,
} = useScaleExercise()

const HANDS = [
  { value: 'right', label: 'Right hand' },
  { value: 'left', label: 'Left hand' },
]

const formatSeconds = (s) => `${s.toFixed(1)}s`

// ---- sidebar: one entry per scale, with its run count for the chosen hand ----
const exerciseItems = computed(() =>
  exercises.map((ex, i) => {
    const runs = progress.scaleRuns[`${ex.id}:${settings.hand}`]
    const info = runs ? ` · ${runs.runs} run${runs.runs === 1 ? '' : 's'}${runs.best !== null ? ` · best ${formatSeconds(runs.best)}` : ''}` : ''
    return { title: ex.title, note: ex.note + info, group: ex.group, icon: i === exerciseIndex.value ? '▶' : '♪' }
  }),
)

// ---- prompt ----
const heading = computed(() => `${exercise.value.title} · ${settings.hand} hand · repeats until you pick another scale`)
const instruction = computed(
  () => `${scale.value.name}: play up and back down (${settings.hand} hand) · key signature: ${keySignatureText.value}`,
)

// ---- stats ----
const meters = computed(() => {
  const s = stats.value
  const last = s.history.at(-1)
  const length = scale.value.notes.length
  return [
    {
      label: 'Runs played',
      detail: `${s.clean} clean · this run ${Math.min(position.value, length)}/${length}`,
      value: String(s.runs),
      fraction: position.value / length,
      ok: position.value >= length,
    },
    {
      label: 'Last run: right first try',
      value: last ? `${Math.round(last.accuracy * 100)}%` : '–',
      fraction: last?.accuracy ?? 0,
      ok: last?.accuracy === 1,
    },
    {
      label: 'Last run: time per note',
      detail: s.best !== null ? `best clean run ${formatSeconds(s.best)}` : '',
      value: last ? formatSeconds(last.seconds) : '–',
      fraction: last && s.best ? s.best / last.seconds : 0,
      ok: !!last && s.best !== null && last.seconds <= s.best,
    },
  ]
})
const recentRuns = computed(() => {
  const recent = stats.value.history.slice(-8)
  if (!recent.length) return 'Play the scale up and down; it starts again automatically.'
  return `Recent runs: ${recent.map((r) => `${Math.round(r.accuracy * 100)}%/${formatSeconds(r.seconds)}`).join(' · ')}`
})
</script>

<template>
  <PracticeLayout>
    <template #sidebar>
      <SegmentedControl :options="HANDS" :model-value="settings.hand" @update:model-value="setHand" />
      <LevelList :items="exerciseItems" :current-index="exerciseIndex" @select="selectExercise" />
    </template>

    <PromptCard :heading="heading" :instruction="instruction">
      <div class="min-h-0 flex-1">
        <MusicStaff
          :staff="clef"
          :notes="scale.notes"
          :current-index="position"
          :flash="flash"
          :signature="scale.signature"
          :fingers="settings.showFingering ? fingers : null"
        />
      </div>
      <FeedbackLine v-bind="feedback" />
      <p class="min-h-6 font-semibold text-good">{{ runSummary }}</p>
      <PracticeActions restart-label="↻ Start over" @reveal="revealAnswer" @restart="restart()" />
    </PromptCard>

    <StatsPanel :meters="meters" :footer="recentRuns" />
    <KeyboardPanel :marks="keyMarks" :fingers="keyFingers" />
  </PracticeLayout>
</template>
