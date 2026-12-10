import { naturalRange, parseNote } from './notes'
import { buildScale, scaleFingering } from './scales'

/**
 * Exercises for both hands. Each exercise is a list of steps; a step lists the
 * notes to press at the same moment (one per hand, or one hand alone).
 * Every note carries its hand ('right' = treble clef, 'left' = bass clef) and finger.
 */

const right = (name, finger) => ({ ...parseNote(name), clef: 'treble', hand: 'right', finger })
const left = (name, finger) => ({ ...parseNote(name), clef: 'bass', hand: 'left', finger })

/** Five-finger positions: right hand C4–G4, left hand C3–G3 (or F2–C3 for contrary motion). */
const RIGHT_FIVE = ['C4', 'D4', 'E4', 'F4', 'G4'].map((name, i) => right(name, i + 1))
const LEFT_FIVE = ['C3', 'D3', 'E3', 'F3', 'G3'].map((name, i) => left(name, 5 - i))
const LEFT_FIVE_DOWN = ['C3', 'B2', 'A2', 'G2', 'F2'].map((name, i) => left(name, i + 1))

/** Up the five fingers and back down: indexes 0 1 2 3 4 3 2 1 0 */
const UP_AND_BACK = [0, 1, 2, 3, 4, 3, 2, 1, 0]

const step = (...notes) => ({ notes: notes.filter(Boolean) })

/** Left hand, then right hand, one note at a time. */
const alternating = () => UP_AND_BACK.flatMap((i) => [step(LEFT_FIVE[i]), step(RIGHT_FIVE[i])])

/** Both hands together, moving the same way. */
const parallel = () => UP_AND_BACK.map((i) => step(LEFT_FIVE[i], RIGHT_FIVE[i]))

/** Both hands together, moving apart from the thumbs and back. */
const contrary = () => UP_AND_BACK.map((i) => step(LEFT_FIVE_DOWN[i], RIGHT_FIVE[i]))

/** Right hand plays every note; left hand joins on every other one (C – E – G – E – C). */
const melodyWithBass = () =>
  UP_AND_BACK.map((i, position) => step(position % 2 === 0 ? LEFT_FIVE[i] : null, RIGHT_FIVE[i]))

/** A scale with both hands together, an octave or two apart. */
function scaleTogether(spec) {
  const rightScale = buildScale(spec, 'treble')
  const leftScale = buildScale(spec, 'bass')
  const rightFingers = scaleFingering(spec, 'treble')
  const leftFingers = scaleFingering(spec, 'bass')
  return {
    signature: rightScale.signature,
    steps: rightScale.notes.map((note, i) =>
      step(
        { ...leftScale.notes[i], hand: 'left', finger: leftFingers[i] },
        { ...note, hand: 'right', finger: rightFingers[i] },
      ),
    ),
  }
}

/** C major in contrary motion: right hand C4 up to C5, left hand C3 down to C2, and back. */
function cMajorContrary() {
  const rightScale = buildScale('C major', 'treble').notes
  const rightFingers = scaleFingering('C major', 'treble')
  const leftDown = naturalRange('C2', 'C3')
    .reverse() // C3, B2, A2 … C2
    .map((note) => ({ ...note, clef: 'bass', hand: 'left' }))
  const leftFingers = [1, 2, 3, 1, 2, 3, 4, 5]
  const leftNotes = [...leftDown, ...leftDown.slice(0, 7).reverse()]
  const leftFingerList = [...leftFingers, ...leftFingers.slice(0, 7).reverse()]
  return {
    steps: rightScale.map((note, i) =>
      step(
        { ...leftNotes[i], finger: leftFingerList[i] },
        { ...note, hand: 'right', finger: rightFingers[i] },
      ),
    ),
  }
}

export const COORDINATION_EXERCISES = [
  {
    id: 'hands:alternating',
    group: 'Five-finger position',
    title: 'Alternating hands',
    note: 'Left, right, left, right · C position',
    how: 'One note at a time: left hand, then right hand',
    steps: alternating(),
  },
  {
    id: 'hands:parallel',
    title: 'Together, same direction',
    note: 'Both hands C–G and back',
    how: 'Both hands at the same moment, moving the same way',
    steps: parallel(),
  },
  {
    id: 'hands:contrary',
    title: 'Together, opposite directions',
    note: 'Thumbs start, hands move apart',
    how: 'Both hands at the same moment, moving away from each other and back',
    steps: contrary(),
  },
  {
    id: 'hands:melody-bass',
    title: 'Melody with bass',
    note: 'Right hand every note, left every other',
    how: 'Right hand plays every note; left hand joins on every second one',
    steps: melodyWithBass(),
  },
  {
    id: 'hands:scale-c',
    group: 'Scales, hands together',
    title: 'C major, hands together',
    note: 'Thumbs cross at different moments',
    how: 'Both hands play the scale at the same time',
    ...scaleTogether('C major'),
  },
  {
    id: 'hands:scale-g',
    title: 'G major, hands together',
    note: '1 sharp: F♯',
    how: 'Both hands play the scale at the same time',
    ...scaleTogether('G major'),
  },
  {
    id: 'hands:scale-d',
    title: 'D major, hands together',
    note: '2 sharps: F♯ C♯',
    how: 'Both hands play the scale at the same time',
    ...scaleTogether('D major'),
  },
  {
    id: 'hands:scale-f',
    title: 'F major, hands together',
    note: '1 flat: B♭ · right hand uses 4 on B♭',
    how: 'Both hands play the scale at the same time',
    ...scaleTogether('F major'),
  },
  {
    id: 'hands:contrary-c',
    title: 'C major, contrary motion',
    note: 'Same fingers in both hands',
    how: 'Hands start on C an octave apart and move away from each other',
    ...cMajorContrary(),
  },
]
