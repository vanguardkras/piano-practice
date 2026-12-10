import { computed } from 'vue'
import { COORDINATION_EXERCISES } from '@/music/coordination'
import { useProgressStore } from '@/stores/progress'
import { useStepPractice } from './useStepPractice'

/** Both-hands exercises on the grand staff, looping like scales. Keys must match exactly. */
export function useCoordinationExercise() {
  const progress = useProgressStore()

  const exerciseIndex = computed(() => progress.levelIndex.hands)
  const exercise = computed(() => COORDINATION_EXERCISES[exerciseIndex.value] ?? COORDINATION_EXERCISES[0])

  const practice = useStepPractice({
    steps: computed(() => exercise.value.steps),
    statsKey: computed(() => exercise.value.id),
    exactOctave: computed(() => true), // each hand has its own octave
  })

  function selectExercise(index) {
    progress.levelIndex.hands = index
    practice.restart()
  }

  return { ...practice, exercises: COORDINATION_EXERCISES, exerciseIndex, exercise, selectExercise }
}
