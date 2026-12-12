<script setup>
import { computed } from 'vue'
import KeyboardPanel from '@/components/keyboard/KeyboardPanel.vue'
import LevelList from '@/components/layout/LevelList.vue'
import PracticeLayout from '@/components/layout/PracticeLayout.vue'
import SegmentedControl from '@/components/layout/SegmentedControl.vue'
import FeedbackLine from '@/components/practice/FeedbackLine.vue'
import PracticeActions from '@/components/practice/PracticeActions.vue'
import PromptCard from '@/components/practice/PromptCard.vue'
import RunStatsPanel from '@/components/practice/RunStatsPanel.vue'
import RunSummary from '@/components/practice/RunSummary.vue'
import MusicStaff from '@/components/staff/MusicStaff.vue'
import { useScaleExercise } from '@/composables/useScaleExercise'
import { runInfo } from '@/practice/runStats'
import { useProgressStore } from '@/stores/progress'
import { useSettingsStore } from '@/stores/settings'

/** Scales: pick a scale and a hand; the scale repeats forever and every run is scored. */
const settings = useSettingsStore()
const progress = useProgressStore()
const {
  exercises, exerciseIndex, exercise, staff, steps, scale, keySignatureText, stats, position, staffNotes,
  feedback, runSummary, flash, keyMarks, keyFingers, selectExercise, setHand, restart, revealAnswer,
} = useScaleExercise()

const HANDS = [
  { value: 'right', label: 'Right' },
  { value: 'left', label: 'Left' },
  { value: 'both', label: 'Both' },
]
const HAND_TEXT = { right: 'right hand', left: 'left hand', both: 'both hands together' }

// One entry per scale, with its run count for the chosen hand
const exerciseItems = computed(() =>
  exercises.map((ex, i) => ({
    title: ex.title,
    note: ex.note + runInfo(progress.practiceRuns[`${ex.id}:${settings.hand}`]),
    group: ex.group,
    icon: i === exerciseIndex.value ? '▶' : '♪',
  })),
)

const handText = computed(() => HAND_TEXT[settings.hand] ?? HAND_TEXT.right)
const heading = computed(() => `${exercise.value.title} · ${handText.value} · repeats until you pick another scale`)
const instruction = computed(
  () => `${scale.value.name}: play up and back down (${handText.value}) · key signature: ${keySignatureText.value}`,
)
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
          :staff="staff"
          :notes="staffNotes"
          layout="even"
          :current-column="position"
          :flash="flash"
          :signature="scale.signature"
          :show-fingers="settings.showFingering"
        />
      </div>
      <FeedbackLine v-bind="feedback" />
      <RunSummary v-bind="runSummary" />
      <PracticeActions restart-label="↻ Start over" @reveal="revealAnswer" @restart="restart()" />
    </PromptCard>

    <RunStatsPanel :stats="stats" :position="position" :length="steps.length" />
    <KeyboardPanel :marks="keyMarks" :fingers="keyFingers" />
  </PracticeLayout>
</template>
