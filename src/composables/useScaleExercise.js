import { computed, ref, watch } from 'vue'
import { noteName } from '@/music/notes'
import { SCALE_EXERCISES, buildScale, describeKeySignature, scaleFingering } from '@/music/scales'
import { MAX_ANSWER_SECONDS, describeMiss, isCorrectKey } from '@/practice/answers'
import { useProgressStore } from '@/stores/progress'
import { useSettingsStore } from '@/stores/settings'
import { useKeyMarks } from './useKeyMarks'
import { useKeyPresses } from './useKeyPresses'

const RESTART_DELAY = 700
const EMPTY_STATS = { runs: 0, clean: 0, best: null, history: [] }

/**
 * Scale practice: play the scale up and back down, then it starts again — forever.
 * Each play-through ("run") is scored and saved per scale and hand.
 */
export function useScaleExercise() {
  const settings = useSettingsStore()
  const progress = useProgressStore()
  const keyMarks = useKeyMarks()

  const exerciseIndex = computed(() => progress.levelIndex.scales)
  const exercise = computed(() => SCALE_EXERCISES[exerciseIndex.value] ?? SCALE_EXERCISES[0])
  const clef = computed(() => (settings.hand === 'left' ? 'bass' : 'treble'))
  const scale = computed(() => buildScale(exercise.value.spec, clef.value))
  const fingers = computed(() => scaleFingering(exercise.value.spec, clef.value))
  const keySignatureText = computed(() => describeKeySignature(scale.value.signature))

  const statsKey = computed(() => `${exercise.value.id}:${settings.hand}`)
  const stats = computed(() => progress.scaleRuns[statsKey.value] ?? EMPTY_STATS)

  const position = ref(0) // index of the note to play next
  const attempts = ref(0) // wrong tries on the current note
  const feedback = ref({ text: '', kind: '' })
  const flash = ref(null)
  let run = null // { notes, firstTry, seconds } for the current play-through
  let noteStartedAt = 0
  let waiting = false

  const currentNote = computed(() => scale.value.notes[position.value] ?? null)

  function restart({ keepFeedback = false } = {}) {
    position.value = 0
    attempts.value = 0
    flash.value = null
    run = { notes: 0, firstTry: 0, seconds: 0 }
    noteStartedAt = performance.now()
    waiting = false
    keyMarks.clearHint()
    if (!keepFeedback) feedback.value = { text: '', kind: '' }
  }

  // A different scale or hand starts a fresh run
  watch([exercise, clef], () => restart())

  function selectExercise(index) {
    progress.levelIndex.scales = index
    restart()
  }

  function setHand(hand) {
    settings.hand = hand
  }

  function handleKey(midi) {
    if (waiting) return
    const target = currentNote.value
    if (isCorrectKey(midi, target.midi, settings.exactOctave)) onCorrect(midi, target)
    else onWrong(midi, target)
  }

  function onCorrect(midi, target) {
    const firstTry = attempts.value === 0
    run.notes++
    if (firstTry) run.firstTry++
    run.seconds += Math.min((performance.now() - noteStartedAt) / 1000, MAX_ANSWER_SECONDS)

    keyMarks.flash(midi, 'good')
    keyMarks.clearHint()
    flash.value = { index: position.value, kind: 'good' }
    feedback.value = { text: `✓ ${noteName(target)}`, kind: 'good' }

    position.value++
    attempts.value = 0
    noteStartedAt = performance.now()
    if (position.value >= scale.value.notes.length) finishRun()
  }

  function onWrong(midi, target) {
    attempts.value++
    const giveHint = attempts.value >= 2
    keyMarks.flash(midi, 'bad')
    if (giveHint) keyMarks.showHint(target.midi, !settings.exactOctave)
    feedback.value = {
      kind: 'bad',
      text: describeMiss({
        playedMidi: midi,
        targetMidi: target.midi,
        exactOctave: settings.exactOctave,
        showDirection: true,
        revealName: giveHint ? noteName(target) : null,
      }),
    }
  }

  function finishRun() {
    const accuracy = run.firstTry / run.notes
    const seconds = run.seconds / run.notes
    const result = progress.recordScaleRun(statsKey.value, accuracy, seconds)
    feedback.value = {
      kind: 'good',
      text:
        `✓ Run ${result.runs} done: ${Math.round(accuracy * 100)}% right first try, ${seconds.toFixed(1)}s per note` +
        (result.clean ? ' · clean run!' : '') +
        (result.isNewBest ? ' · new best time! 🎉' : '') +
        ' Again!',
    }
    waiting = true
    setTimeout(() => restart({ keepFeedback: true }), RESTART_DELAY)
  }

  function revealAnswer() {
    const target = currentNote.value
    if (!target || waiting) return
    attempts.value = Math.max(attempts.value, 1)
    keyMarks.showHint(target.midi, !settings.exactOctave)
    feedback.value = { text: `It's ${noteName(target)}. Now play it.`, kind: 'info' }
  }

  /** Finger numbers for the on-screen keys: { midi: { finger, active } } */
  const keyFingers = computed(() => {
    if (!settings.showFingering) return {}
    const result = {}
    scale.value.notes.forEach((note, i) => {
      result[note.midi] ??= { finger: fingers.value[i], active: false }
    })
    if (currentNote.value) result[currentNote.value.midi].active = true
    return result
  })

  useKeyPresses(handleKey)
  restart()

  return {
    exercises: SCALE_EXERCISES,
    exerciseIndex,
    exercise,
    clef,
    scale,
    fingers,
    keySignatureText,
    stats,
    position,
    currentNote,
    feedback,
    flash,
    keyMarks: keyMarks.marks,
    keyFingers,
    selectExercise,
    setHand,
    restart,
    revealAnswer,
  }
}
