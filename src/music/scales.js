import { LETTERS, accidentalSymbol, makeNote } from './notes'

/**
 * Scales: building them, their key signatures and fingerings.
 * A scale is written as 'C major', 'Bb major', 'A minor' or 'A harmonic'.
 */

const STEPS = {
  major: [2, 2, 1, 2, 2, 2, 1],
  minor: [2, 1, 2, 2, 1, 2, 2],
  harmonic: [2, 1, 2, 2, 1, 3, 1],
}
const TYPE_LABEL = { major: 'major', minor: 'natural minor', harmonic: 'harmonic minor' }

function parseScaleName(spec) {
  const [tonic, type] = spec.split(' ')
  const acc = tonic.includes('#') ? 1 : tonic.includes('b') ? -1 : 0
  return { letter: tonic[0], acc, type, tonic }
}

/** The 8 notes of the scale going up, one octave, spelled with the right letters. */
function ascendingNotes(spec, clef) {
  const { letter, acc, type } = parseScaleName(spec)
  // Treble: start in octave 4. Bass: keep the scale inside the bass staff.
  const octave = clef === 'treble' ? 4 : LETTERS.indexOf(letter) >= 3 ? 2 : 3
  const first = makeNote(letter, octave, acc, clef)
  const notes = [first]
  let midi = first.midi
  for (let i = 0; i < 7; i++) {
    midi += STEPS[type][i]
    const d = first.d + i + 1
    const stepLetter = LETTERS[d % 7]
    const stepOctave = Math.floor(d / 7)
    const natural = makeNote(stepLetter, stepOctave)
    notes.push(makeNote(stepLetter, stepOctave, midi - natural.midi, clef))
  }
  return notes
}

/**
 * Builds a scale exercise: one octave up and back down (15 notes),
 * plus its key signature as { letter: acc }.
 */
export function buildScale(spec, clef = 'treble') {
  const { tonic, type, letter, acc } = parseScaleName(spec)
  const up = ascendingNotes(spec, clef)
  // Harmonic minor uses the key signature of the natural minor
  const signatureSource = type === 'harmonic' ? ascendingNotes(`${tonic} minor`, clef) : up
  const signature = {}
  signatureSource.slice(0, 7).forEach((note) => {
    if (note.acc) signature[note.letter] = note.acc
  })
  return {
    name: `${letter}${accidentalSymbol(acc)} ${TYPE_LABEL[type]}`,
    notes: [...up, ...up.slice(0, 7).reverse()],
    signature,
  }
}

const SHARP_ORDER = 'FCGDAEB'
const FLAT_ORDER = 'BEADGCF'

/** The key signature in the order it is written: { acc: 1 | -1, letters: ['F', 'C'] } */
export function keySignatureOrder(signature) {
  const sharps = [...SHARP_ORDER].filter((l) => signature[l] === 1)
  const flats = [...FLAT_ORDER].filter((l) => signature[l] === -1)
  return sharps.length ? { acc: 1, letters: sharps } : { acc: -1, letters: flats }
}

/** '2 sharps: F♯ C♯' */
export function describeKeySignature(signature) {
  const { acc, letters } = keySignatureOrder(signature)
  if (!letters.length) return 'no sharps or flats'
  const word = acc === 1 ? 'sharp' : 'flat'
  return `${letters.length} ${word}${letters.length > 1 ? 's' : ''}: ${letters.map((l) => l + accidentalSymbol(acc)).join(' ')}`
}

/** Standard one-octave fingerings (1 = thumb … 5 = pinky), from the bottom note to the top note. */
const FINGERINGS = {
  treble: {
    default: '12312345',
    'F major': '12341234',
    'Bb major': '21231234',
    'Eb major': '31234123',
    'Ab major': '34123123',
    'Db major': '23123412',
    'F# major': '23412312',
  },
  bass: {
    default: '54321321',
    'B major': '43214321',
    'Bb major': '32143213',
    'Eb major': '32143213',
    'Ab major': '32143213',
    'Db major': '32143213',
    'F# major': '43213214',
  },
}

/** Finger for each of the 15 notes (up, then the same fingers back down). */
export function scaleFingering(spec, clef) {
  const key = spec.replace('harmonic', 'minor') // harmonic minor uses the natural-minor fingering
  const up = [...(FINGERINGS[clef][key] ?? FINGERINGS[clef].default)].map(Number)
  return [...up, ...up.slice(0, 7).reverse()]
}

/**
 * Practice steps for a scale (see useStepPractice): one step per position, up and back down.
 * hand 'right' (treble) or 'left' (bass): one note per step.
 * hand 'both': left and right hand together in each step, on the grand staff.
 */
export function scaleSteps(spec, hand) {
  const handNotes = (handName) => {
    const clef = handName === 'left' ? 'bass' : 'treble'
    const fingers = scaleFingering(spec, clef)
    return buildScale(spec, clef).notes.map((note, i) => ({ ...note, hand: handName, finger: fingers[i] }))
  }
  if (hand !== 'both') return handNotes(hand).map((note) => ({ notes: [note] }))
  const left = handNotes('left')
  return handNotes('right').map((note, i) => ({ notes: [left[i], note] }))
}

const SCALE_GROUPS = [
  ['Major', ['C major', 'G major', 'F major', 'D major', 'Bb major', 'A major', 'Eb major', 'E major', 'Ab major', 'B major', 'Db major', 'F# major']],
  ['Natural minor', ['A minor', 'E minor', 'D minor', 'G minor']],
  ['Harmonic minor', ['A harmonic', 'E harmonic', 'D harmonic', 'G harmonic']],
]

/** One practice exercise per scale. */
export const SCALE_EXERCISES = SCALE_GROUPS.flatMap(([group, specs]) =>
  specs.map((spec, i) => {
    const scale = buildScale(spec)
    return {
      id: `scale:${spec}`,
      spec,
      group: i === 0 ? group : null,
      title: scale.name,
      note: describeKeySignature(scale.signature),
    }
  }),
)
