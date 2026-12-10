/**
 * Note model and helpers.
 *
 * A note is a plain object:
 *   { letter: 'C'..'B', octave, acc: -1 | 0 | 1, d, midi, clef? }
 * - `d` is the diatonic index (octave * 7 + letter index); it decides the vertical
 *   position on the staff.
 * - `midi` is the key number on the keyboard (middle C = C4 = 60).
 */

export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
const LETTER_SEMITONES = [0, 2, 4, 5, 7, 9, 11]
const PITCH_CLASS_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B']
const BLACK_PITCH_CLASSES = [1, 3, 6, 8, 10]

export const MIDDLE_C_D = 28 // diatonic index of C4

export function makeNote(letter, octave, acc = 0, clef) {
  const index = LETTERS.indexOf(letter)
  return {
    letter,
    octave,
    acc,
    d: octave * 7 + index,
    midi: 12 * (octave + 1) + LETTER_SEMITONES[index] + acc,
    clef,
  }
}

/** 'C4' → note */
export function parseNote(text) {
  return makeNote(text[0], parseInt(text.slice(1), 10))
}

export const accidentalSymbol = (acc) => (acc === 1 ? '♯' : acc === -1 ? '♭' : '')

/** 'F♯4' */
export const noteName = (note) => note.letter + accidentalSymbol(note.acc) + note.octave

/** 'F♯' (no octave) */
export const pitchClassName = (note) => note.letter + accidentalSymbol(note.acc)

/** 66 → 'F♯4' */
export const midiName = (midi) => PITCH_CLASS_NAMES[midi % 12] + (Math.floor(midi / 12) - 1)

export const pitchClassOfMidi = (midi) => PITCH_CLASS_NAMES[midi % 12]

export const isBlackKey = (midi) => BLACK_PITCH_CLASSES.includes(midi % 12)

/** All natural (white-key) notes from `from` to `to`, inclusive: naturalRange('C4', 'G4') */
export function naturalRange(from, to) {
  const start = parseNote(from).d
  const end = parseNote(to).d
  const notes = []
  for (let d = start; d <= end; d++) notes.push(makeNote(LETTERS[d % 7], Math.floor(d / 7)))
  return notes
}

/** Adds the sharp and flat versions of every natural (skipping E♯, B♯, C♭, F♭). */
export function withAccidentals(naturals) {
  const notes = []
  for (const note of naturals) {
    notes.push(note)
    if (note.letter !== 'E' && note.letter !== 'B') notes.push(makeNote(note.letter, note.octave, 1))
    if (note.letter !== 'C' && note.letter !== 'F') notes.push(makeNote(note.letter, note.octave, -1))
  }
  return notes
}

/**
 * Gives every note a clef. On the grand staff, notes above middle C go to the
 * treble clef, below it to the bass clef, and middle C appears in both.
 */
export function assignClefs(notes, staff) {
  if (staff !== 'grand') return notes.map((note) => ({ ...note, clef: staff }))
  return notes.flatMap((note) => {
    if (note.d > MIDDLE_C_D) return [{ ...note, clef: 'treble' }]
    if (note.d < MIDDLE_C_D) return [{ ...note, clef: 'bass' }]
    return [{ ...note, clef: 'treble' }, { ...note, clef: 'bass' }]
  })
}

/** Spells a key number as a note, preferring sharps or flats (`prefer` = 1 or -1). */
export function spellMidi(midi, prefer = 1) {
  const pitchClass = midi % 12
  const octave = Math.floor(midi / 12) - 1
  const natural = LETTER_SEMITONES.indexOf(pitchClass)
  if (natural >= 0) return makeNote(LETTERS[natural], octave)
  if (prefer === -1) return makeNote(LETTERS[LETTER_SEMITONES.indexOf(pitchClass + 1)], octave, -1)
  return makeNote(LETTERS[LETTER_SEMITONES.indexOf(pitchClass - 1)], octave, 1)
}
