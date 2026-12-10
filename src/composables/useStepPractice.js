import { computed, ref, watch } from 'vue'
import { midiName, noteName } from '@/music/notes'
import {
  HANDS_TOGETHER_MS,
  MAX_ANSWER_SECONDS,
  PRESSED_TOGETHER_MS,
  describeMiss,
  isCorrectKey,
} from '@/practice/answers'
import { useProgressStore } from '@/stores/progress'
import { useSettingsStore } from '@/stores/settings'
import { useKeyMarks } from './useKeyMarks'
import { useKeyPresses } from './useKeyPresses'

const EMPTY_STATS = { runs: 0, clean: 0, best: null, history: [] }

/**
 * Engine for looping exercises (scales, both hands).
 *
 * An exercise is a list of steps; a step is one or more notes played at the same time:
 *   { notes: [{ ...note, finger?, hand? }] }
 * When the last step is played the exercise starts again at once, and the finished
 * play-through ("run") is scored and saved under `statsKey`.
 *
 * A step is clean when it had no wrong keys, no extra keys pressed with it, and —
 * for steps with several notes — all its keys came within HANDS_TOGETHER_MS.
 *
 * @param {object} options
 * @param {import('vue').Ref<Array>} options.steps
 * @param {import('vue').Ref<string>} options.statsKey
 * @param {import('vue').Ref<boolean>} options.exactOctave
 */
export function useStepPractice({ steps, statsKey, exactOctave }) {
  const settings = useSettingsStore()
  const progress = useProgressStore()
  const keyMarks = useKeyMarks()

  const position = ref(0) // index of the step to play next
  const pressed = ref([]) // keys of the current step already played
  const feedback = ref({ text: '', kind: '' }) // about the last key / step
  const runSummary = ref({ text: '', clean: false }) // the last finished run; stays while the next run is played
  const flash = ref(null) // { column, kind } colours a step on the staff

  let stepState = newStepState(performance.now())
  let run = [] // results of this play-through: { clean, seconds, spreadMs }
  let lastStep = null // the step just completed, to catch extra keys pressed together with it

  const stats = computed(() => progress.practiceRuns[statsKey.value] ?? EMPTY_STATS)
  const currentStep = computed(() => steps.value[position.value] ?? null)
  const remainingNotes = computed(
    () => currentStep.value?.notes.filter((note) => !pressed.value.includes(note.midi)) ?? [],
  )

  function newStepState(now) {
    return { startedAt: now, firstKeyAt: null, mistakes: 0 }
  }

  function restart({ keepFeedback = false } = {}) {
    position.value = 0
    pressed.value = []
    flash.value = null
    run = []
    lastStep = null
    stepState = newStepState(performance.now())
    keyMarks.clearHint()
    if (!keepFeedback) {
      feedback.value = { text: '', kind: '' }
      runSummary.value = { text: '', clean: false }
    }
  }

  // A different exercise (or hand) starts a fresh run
  watch(steps, () => restart())

  function handleKey(midi) {
    const now = performance.now()
    const pressedWithLastStep =
      lastStep && now - lastStep.at < PRESSED_TOGETHER_MS && !lastStep.midis.includes(midi)
    if (pressedWithLastStep) return onExtraKey(midi)
    if (pressed.value.includes(midi)) return // same key again within the step: ignore

    const note = remainingNotes.value.find((n) => isCorrectKey(midi, n.midi, exactOctave.value))
    if (note) onCorrectKey(midi, note, now)
    else onWrongKey(midi)
  }

  function onCorrectKey(midi, note, now) {
    pressed.value.push(note.midi)
    stepState.firstKeyAt ??= now
    keyMarks.flash(midi, 'good')
    if (remainingNotes.value.length === 0) completeStep(now)
  }

  function completeStep(now) {
    const step = currentStep.value
    const severalKeys = step.notes.length > 1
    const spreadMs = Math.round(now - stepState.firstKeyAt)
    const together = !severalKeys || spreadMs <= HANDS_TOGETHER_MS
    const result = {
      clean: stepState.mistakes === 0 && together,
      seconds: Math.min((stepState.firstKeyAt - stepState.startedAt) / 1000, MAX_ANSWER_SECONDS),
      spreadMs: severalKeys ? spreadMs : null,
    }
    run.push(result)

    const names = step.notes.map(noteName).join(' + ')
    if (!severalKeys) feedback.value = { text: `✓ ${names}`, kind: 'good' }
    else if (together) feedback.value = { text: `✓ ${names} · hands ${spreadMs} ms apart`, kind: 'good' }
    else feedback.value = { text: `${names}: hands ${spreadMs} ms apart. Press them at the same moment.`, kind: 'bad' }

    keyMarks.clearHint()
    flash.value = { column: position.value, kind: 'good' }
    position.value++
    pressed.value = []
    stepState = newStepState(now)

    if (position.value >= steps.value.length) {
      // Start the next run at once; score the finished one a moment later,
      // so an extra key pressed with its last step still counts against it
      const finishedRun = run
      restart({ keepFeedback: true })
      setTimeout(() => scoreRun(finishedRun), PRESSED_TOGETHER_MS)
    }
    lastStep = { midis: step.notes.map((n) => n.midi), at: now, result }
  }

  /** A wrong key pressed together with the right one(s): that step is no longer clean. */
  function onExtraKey(midi) {
    lastStep.result.clean = false
    keyMarks.flash(midi, 'bad')
    feedback.value = {
      kind: 'bad',
      text: `You also pressed ${midiName(midi)} with the right key. That step isn't clean.`,
    }
  }

  function onWrongKey(midi) {
    stepState.mistakes++
    const remaining = remainingNotes.value
    const giveHint = stepState.mistakes >= 2
    keyMarks.flash(midi, 'bad')
    if (giveHint) keyMarks.showHint(remaining.map((n) => n.midi), !exactOctave.value)

    if (remaining.length === 1) {
      feedback.value = {
        kind: 'bad',
        text: describeMiss({
          playedMidi: midi,
          targetMidi: remaining[0].midi,
          exactOctave: exactOctave.value,
          showDirection: true,
          revealName: giveHint ? noteName(remaining[0]) : null,
        }),
      }
    } else {
      const hint = giveHint ? ` Hint: ${remaining.map(noteName).join(' + ')} (highlighted).` : ''
      feedback.value = { kind: 'bad', text: `That key isn't in this step.${hint}` }
    }
  }

  function scoreRun(results) {
    const accuracy = results.filter((r) => r.clean).length / results.length
    const seconds = results.reduce((sum, r) => sum + r.seconds, 0) / results.length
    const spreads = results.map((r) => r.spreadMs).filter((ms) => ms !== null)
    const spreadMs = spreads.length ? Math.round(spreads.reduce((a, b) => a + b, 0) / spreads.length) : null
    const saved = progress.recordRun(statsKey.value, { accuracy, seconds, spreadMs })
    runSummary.value = {
      clean: saved.clean,
      text:
        `Run ${saved.runs}: ${Math.round(accuracy * 100)}% clean, ${seconds.toFixed(1)}s per step` +
        (spreadMs !== null ? `, hands ${spreadMs} ms apart` : '') +
        (saved.clean ? ' · clean run!' : '') +
        (saved.isNewBest ? ' · new best time! 🎉' : ''),
    }
  }

  /** "Show answer": counts as a mistake, highlights the key(s). */
  function revealAnswer() {
    const remaining = remainingNotes.value
    if (!remaining.length) return
    stepState.mistakes = Math.max(stepState.mistakes, 1)
    keyMarks.showHint(remaining.map((n) => n.midi), !exactOctave.value)
    feedback.value = { text: `It's ${remaining.map(noteName).join(' + ')}. Now play it.`, kind: 'info' }
  }

  /** Notes for <MusicStaff>: every step is a column; notes already played are marked done. */
  const staffNotes = computed(() =>
    steps.value.flatMap((step, column) =>
      step.notes.map((note) => ({
        ...note,
        column,
        done: column < position.value || (column === position.value && pressed.value.includes(note.midi)),
      })),
    ),
  )

  /** Finger numbers for the on-screen keys: { midi: { finger, active } } */
  const keyFingers = computed(() => {
    if (!settings.showFingering) return {}
    const result = {}
    for (const step of steps.value) {
      for (const note of step.notes) {
        if (note.finger) result[note.midi] ??= { finger: note.finger, active: false }
      }
    }
    for (const note of remainingNotes.value) {
      if (result[note.midi]) result[note.midi] = { finger: note.finger, active: true }
    }
    return result
  })

  useKeyPresses(handleKey)
  restart()

  return {
    position,
    currentStep,
    stats,
    feedback,
    runSummary,
    flash,
    staffNotes,
    keyMarks: keyMarks.marks,
    keyFingers,
    restart,
    revealAnswer,
  }
}
