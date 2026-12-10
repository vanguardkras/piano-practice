<script setup>
import { computed } from 'vue'
import KeyboardPanel from '@/components/keyboard/KeyboardPanel.vue'
import LevelList from '@/components/layout/LevelList.vue'
import PracticeLayout from '@/components/layout/PracticeLayout.vue'
import FeedbackLine from '@/components/practice/FeedbackLine.vue'
import PracticeActions from '@/components/practice/PracticeActions.vue'
import PromptCard from '@/components/practice/PromptCard.vue'
import RunStatsPanel from '@/components/practice/RunStatsPanel.vue'
import RunSummary from '@/components/practice/RunSummary.vue'
import MusicStaff from '@/components/staff/MusicStaff.vue'
import { useCoordinationExercise } from '@/composables/useCoordinationExercise'
import { HANDS_TOGETHER_MS } from '@/practice/answers'
import { runInfo } from '@/practice/runStats'
import { useProgressStore } from '@/stores/progress'
import { useSettingsStore } from '@/stores/settings'

/** Both hands: coordination exercises on the grand staff, repeating like scales. */
const settings = useSettingsStore()
const progress = useProgressStore()
const {
  exercises, exerciseIndex, exercise, stats, position, staffNotes,
  feedback, runSummary, flash, keyMarks, keyFingers, selectExercise, restart, revealAnswer,
} = useCoordinationExercise()

const exerciseItems = computed(() =>
  exercises.map((ex, i) => ({
    title: ex.title,
    note: ex.note + runInfo(progress.practiceRuns[ex.id]),
    group: ex.group,
    icon: i === exerciseIndex.value ? '▶' : '♪',
  })),
)

const heading = computed(
  () => `${exercise.value.title} · notes in one column are played together (within ${HANDS_TOGETHER_MS} ms)`,
)
</script>

<template>
  <PracticeLayout>
    <template #sidebar>
      <LevelList :items="exerciseItems" :current-index="exerciseIndex" @select="selectExercise" />
    </template>

    <PromptCard :heading="heading" :instruction="exercise.how">
      <div class="min-h-0 flex-1">
        <MusicStaff
          staff="grand"
          :notes="staffNotes"
          layout="even"
          :current-column="position"
          :flash="flash"
          :signature="exercise.signature ?? null"
          :show-fingers="settings.showFingering"
        />
      </div>
      <FeedbackLine v-bind="feedback" />
      <RunSummary v-bind="runSummary" />
      <PracticeActions restart-label="↻ Start over" @reveal="revealAnswer" @restart="restart()" />
    </PromptCard>

    <RunStatsPanel :stats="stats" :position="position" :length="exercise.steps.length" />
    <KeyboardPanel :marks="keyMarks" :fingers="keyFingers" />
  </PracticeLayout>
</template>
