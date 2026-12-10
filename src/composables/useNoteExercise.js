import { computed, reactive, ref } from 'vue'
import { LEVELS_BY_MODE } from '@/music/levels'
import { noteName, pitchClassName, spellMidi } from '@/music/notes'
import { MAX_ANSWER_SECONDS, describeMiss, isCorrectKey } from '@/practice/answers'
import { pickNotes } from '@/practice/picker'
import { scoreRound } from '@/practice/rounds'
import { useProgressStore } from '@/stores/progress'
import { useSettingsStore } from '@/stores/settings'
import { useKeyMarks } from './useKeyMarks'
import { useKeyPresses } from './useKeyPresses'

const NEXT_QUESTION_DELAY = { single: 250, phrase: 450 }
const RESULT_DELAY = 350

/**
 * "Read notes" (mode 'read': a note on the staff) and "Find keys" (mode 'find': a note name).
 * Questions come in rounds of 20; the round ends with a pass / try-again result.
 */
export function useNoteExercise(mode) {
  const settings = useSettingsStore()
  const progress = useProgressStore()
  const keyMarks = useKeyMarks()
  const levels = LEVELS_BY_MODE[mode]
  const isFindMode = mode === 'find'

  const levelIndex = computed(() => progress.levelIndex[mode])
  const level = computed(() => levels[levelIndex.value] ?? levels[0])
  const exactOctave = computed(() => (isFindMode ? level.value.octave : settings.exactOctave))

  /** How a note is named and tracked: 'F♯4', or just 'F♯' when the octave doesn't matter. */
  const nameOf = (note) => (isFindMode && !level.value.octave ? pitchClassName(note) : noteName(note))

  const question = ref(null) // { notes, position, attempts, startedAt }
  const answers = ref([]) // this round: [{ ok, seconds }]
  const feedback = ref({ text: '', kind: '' })
  const wrongGuess = ref(null) // the wrongly played note, drawn in red on the staff
  const flash = ref(null) // { column, kind } colours a note on the staff
  const showResult = ref(false)
  const session = reactive({ right: 0, total: 0, streak: 0 })
  let waiting = false // between the last correct note and the next question

  const score = computed(() => scoreRound(answers.value, level.value))
  const currentNote = computed(() => question.value?.notes[question.value.position] ?? null)
  const troubleNotes = computed(() => progress.troubleNotes(mode))

  function nextQuestion() {
    const previous = question.value?.notes.at(-1)
    const notes = pickNotes({
      pool: settings.notesInRange(level.value.pool()),
      length: level.value.phrase ?? 1,
      keyOf: nameOf,
      noteStats: progress.noteStats[mode],
      previousKey: previous ? nameOf(previous) : null,
    })
    question.value = { notes, position: 0, attempts: 0, startedAt: performance.now() }
    feedback.value = { text: '', kind: '' }
    wrongGuess.value = null
    flash.value = null
    keyMarks.clearHint()
    waiting = false
  }

  function startRound() {
    answers.value = []
    showResult.value = false
    nextQuestion()
  }

  function selectLevel(index) {
    progress.levelIndex[mode] = index
    startRound()
  }

  function handleKey(midi) {
    if (!question.value || waiting || showResult.value) return
    const target = currentNote.value
    if (isCorrectKey(midi, target.midi, exactOctave.value)) onCorrect(midi, target)
    else onWrong(midi, target)
  }

  function onCorrect(midi, target) {
    const q = question.value
    const firstTry = q.attempts === 0
    const seconds = Math.min((performance.now() - q.startedAt) / 1000, MAX_ANSWER_SECONDS)

    answers.value.push({ ok: firstTry, seconds })
    progress.recordAnswer(mode, nameOf(target), firstTry, seconds)
    session.total++
    if (firstTry) {
      session.right++
      session.streak++
    }

    keyMarks.flash(midi, 'good')
    keyMarks.clearHint()
    feedback.value = { text: `✓ ${nameOf(target)}`, kind: 'good' }
    flash.value = { column: q.position, kind: 'good' }
    wrongGuess.value = null

    q.position++
    q.attempts = 0
    q.startedAt = performance.now()
    if (q.position < q.notes.length) return

    waiting = true
    if (score.value.finished) setTimeout(finishRound, RESULT_DELAY)
    else setTimeout(nextQuestion, level.value.phrase ? NEXT_QUESTION_DELAY.phrase : NEXT_QUESTION_DELAY.single)
  }

  function onWrong(midi, target) {
    const q = question.value
    q.attempts++
    if (q.attempts === 1) session.streak = 0
    const giveHint = q.attempts >= 2

    keyMarks.flash(midi, 'bad')
    if (giveHint) keyMarks.showHint(target.midi, !exactOctave.value)
    feedback.value = {
      kind: 'bad',
      text: describeMiss({
        playedMidi: midi,
        targetMidi: target.midi,
        exactOctave: exactOctave.value,
        showDirection: !isFindMode,
        revealName: giveHint ? nameOf(target) : null,
      }),
    }
    // Show the wrong note next to the right one (single notes only, to keep phrases readable)
    if (!isFindMode && q.notes.length === 1) {
      wrongGuess.value = { ...spellMidi(midi, target.acc || 1), clef: target.clef }
    }
  }

  function finishRound() {
    if (score.value.passed) progress.markPassed(level.value.id)
    showResult.value = true
  }

  /** "Show answer": counts as a mistake, highlights the key. */
  function revealAnswer() {
    const target = currentNote.value
    if (!target || waiting) return
    question.value.attempts = Math.max(question.value.attempts, 1)
    keyMarks.showHint(target.midi, !exactOctave.value)
    feedback.value = { text: `It's ${nameOf(target)}. Now play it.`, kind: 'info' }
  }

  useKeyPresses(handleKey)
  startRound()

  return {
    levels,
    levelIndex,
    level,
    question,
    currentNote,
    feedback,
    wrongGuess,
    flash,
    keyMarks: keyMarks.marks,
    score,
    showResult,
    session,
    troubleNotes,
    nameOf,
    selectLevel,
    startRound,
    revealAnswer,
    skip: nextQuestion,
  }
}
