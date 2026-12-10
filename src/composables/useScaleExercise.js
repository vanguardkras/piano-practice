import { computed, ref, watch } from 'vue'
import { midiName, noteName } from '@/music/notes'
import { SCALE_EXERCISES, buildScale, describeKeySignature, scaleFingering } from '@/music/scales'
import { MAX_ANSWER_SECONDS, PRESSED_TOGETHER_MS, describeMiss, isCorrectKey } from '@/practice/answers'
import { useProgressStore } from '@/stores/progress'
import { useSettingsStore } from '@/stores/settings'
import { useKeyMarks } from './useKeyMarks'
import { useKeyPresses } from './useKeyPresses'

const EMPTY_STATS = { runs: 0, clean: 0, best: null, history: [] }

/**
 * Scale practice: play the scale up and back down, then it starts again straight away — forever.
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
  const feedback = ref({ text: '', kind: '' }) // about the last key played
  const runSummary = ref('') // about the last finished run; stays while the next run is played
  const flash = ref(null)
  let run = [] // the current play-through: one { firstTry, seconds } per note played
  let noteStartedAt = 0
  // The last correct key and the run it belongs to, to catch extra keys pressed together with it
  let lastCorrect = { midi: null, at: 0, run: null }

  const currentNote = computed(() => scale.value.notes[position.value] ?? null)

  function restart({ keepFeedback = false } = {}) {
    position.value = 0
    attempts.value = 0
    flash.value = null
    run = []
    noteStartedAt = performance.now()
    lastCorrect = { midi: null, at: 0, run: null }
    keyMarks.clearHint()
    if (!keepFeedback) {
      feedback.value = { text: '', kind: '' }
      runSummary.value = ''
    }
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
    const pressedTogether =
      lastCorrect.run && midi !== lastCorrect.midi && performance.now() - lastCorrect.at < PRESSED_TOGETHER_MS
    if (pressedTogether) return onExtraKey(midi)
    const target = currentNote.value
    if (isCorrectKey(midi, target.midi, settings.exactOctave)) onCorrect(midi, target)
    else onWrong(midi, target)
  }

  function onCorrect(midi, target) {
    const now = performance.now()
    run.push({ firstTry: attempts.value === 0, seconds: Math.min((now - noteStartedAt) / 1000, MAX_ANSWER_SECONDS) })
    const playedRun = run

    keyMarks.flash(midi, 'good')
    keyMarks.clearHint()
    flash.value = { index: position.value, kind: 'good' }
    feedback.value = { text: `✓ ${noteName(target)}`, kind: 'good' }

    position.value++
    attempts.value = 0
    noteStartedAt = now
    if (position.value >= scale.value.notes.length) {
      // The next run starts at once; the finished one is scored a moment later,
      // so an extra key pressed with its last note still counts against it
      restart({ keepFeedback: true })
      setTimeout(() => scoreRun(playedRun), PRESSED_TOGETHER_MS)
    }
    lastCorrect = { midi, at: now, run: playedRun }
  }

  /** A wrong key pressed together with the right one: the note no longer counts as clean. */
  function onExtraKey(midi) {
    lastCorrect.run.at(-1).firstTry = false
    keyMarks.flash(midi, 'bad')
    feedback.value = {
      kind: 'bad',
      text: `You also pressed ${midiName(midi)} together with ${midiName(lastCorrect.midi)}. That note isn't clean.`,
    }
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

  function scoreRun(notes) {
    const accuracy = notes.filter((note) => note.firstTry).length / notes.length
    const seconds = notes.reduce((sum, note) => sum + note.seconds, 0) / notes.length
    const result = progress.recordScaleRun(statsKey.value, accuracy, seconds)
    runSummary.value =
      `Run ${result.runs}: ${Math.round(accuracy * 100)}% right first try, ${seconds.toFixed(1)}s per note` +
      (result.clean ? ' · clean run!' : '') +
      (result.isNewBest ? ' · new best time! 🎉' : '')
  }

  function revealAnswer() {
    const target = currentNote.value
    if (!target) return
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
    runSummary,
    flash,
    keyMarks: keyMarks.marks,
    keyFingers,
    selectExercise,
    setHand,
    restart,
    revealAnswer,
  }
}
