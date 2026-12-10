import { computed } from 'vue'
import { SCALE_EXERCISES, buildScale, describeKeySignature, scaleFingering } from '@/music/scales'
import { useProgressStore } from '@/stores/progress'
import { useSettingsStore } from '@/stores/settings'
import { useStepPractice } from './useStepPractice'

/**
 * Scale practice: pick a scale and a hand, play it up and back down, again and again.
 * Every note is one step of the shared step-practice engine.
 */
export function useScaleExercise() {
  const settings = useSettingsStore()
  const progress = useProgressStore()

  const exerciseIndex = computed(() => progress.levelIndex.scales)
  const exercise = computed(() => SCALE_EXERCISES[exerciseIndex.value] ?? SCALE_EXERCISES[0])
  const clef = computed(() => (settings.hand === 'left' ? 'bass' : 'treble'))
  const scale = computed(() => buildScale(exercise.value.spec, clef.value))
  const keySignatureText = computed(() => describeKeySignature(scale.value.signature))

  const steps = computed(() => {
    const fingers = scaleFingering(exercise.value.spec, clef.value)
    return scale.value.notes.map((note, i) => ({ notes: [{ ...note, finger: fingers[i] }] }))
  })

  const practice = useStepPractice({
    steps,
    statsKey: computed(() => `${exercise.value.id}:${settings.hand}`),
    exactOctave: computed(() => settings.exactOctave),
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
    clef,
    scale,
    keySignatureText,
    selectExercise,
    setHand,
  }
}
