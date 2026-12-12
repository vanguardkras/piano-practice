import { computed } from 'vue'
import { SCALE_EXERCISES, buildScale, describeKeySignature, scaleSteps } from '@/music/scales'
import { useProgressStore } from '@/stores/progress'
import { useSettingsStore } from '@/stores/settings'
import { useStepPractice } from './useStepPractice'

/**
 * Scale practice: pick a scale and a hand (right, left or both), play it up and back down,
 * again and again. Each position in the scale is one step of the shared step-practice engine.
 */
export function useScaleExercise() {
  const settings = useSettingsStore()
  const progress = useProgressStore()

  const exerciseIndex = computed(() => progress.levelIndex.scales)
  const exercise = computed(() => SCALE_EXERCISES[exerciseIndex.value] ?? SCALE_EXERCISES[0])
  /** 'treble', 'bass', or 'grand' for both hands */
  const staff = computed(() => ({ right: 'treble', left: 'bass', both: 'grand' })[settings.hand] ?? 'treble')
  const scale = computed(() => buildScale(exercise.value.spec))
  const keySignatureText = computed(() => describeKeySignature(scale.value.signature))
  const steps = computed(() => scaleSteps(exercise.value.spec, settings.hand))

  const practice = useStepPractice({
    steps,
    statsKey: computed(() => `${exercise.value.id}:${settings.hand}`),
    // With both hands the two notes share a name, so the exact key always matters
    exactOctave: computed(() => settings.hand === 'both' || settings.exactOctave),
  })

  function selectExercise(index) {
    progress.levelIndex.scales = index
    practice.restart()
  }

  function setHand(hand) {
    settings.hand = hand
  }

  return {
    ...practice,
    exercises: SCALE_EXERCISES,
    exerciseIndex,
    exercise,
    staff,
    steps,
    scale,
    keySignatureText,
    selectExercise,
    setHand,
  }
}
