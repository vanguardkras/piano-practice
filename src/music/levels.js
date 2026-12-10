import { assignClefs, naturalRange, withAccidentals } from './notes'
import { isLedgerNote } from './staff'

/**
 * Levels for the "Read notes" and "Find keys" modes.
 * Each level has a `pool()` of notes it can ask for.
 * - `staff`: which staff to draw (read mode)
 * - `phrase`: number of notes shown at once (read mode)
 * - `octave`: whether the exact octave matters (find mode)
 */

/** Grand staff C2–C6, plus notes written on ledger lines of the "other" clef; ledger notes come up more. */
function ledgerLinePool() {
  const grand = assignClefs(naturalRange('C2', 'C6'), 'grand')
  const crossover = [
    ...assignClefs(naturalRange('A3', 'B3'), 'treble'),
    ...assignClefs(naturalRange('D4', 'E4'), 'bass'),
  ]
  return [...grand, ...crossover].map((note) => ({ ...note, weight: isLedgerNote(note) ? 2.5 : 1 }))
}

const notesOn = (staff, from, to, { accidentals = false } = {}) => () => {
  const naturals = naturalRange(from, to)
  return assignClefs(accidentals ? withAccidentals(naturals) : naturals, staff)
}

export const READ_LEVELS = [
  { id: 'r1', title: 'Middle C to G', note: 'Treble clef · 5 notes', staff: 'treble', pool: notesOn('treble', 'C4', 'G4') },
  { id: 'r2', title: 'Treble: C4 – C5', note: 'One octave from middle C', staff: 'treble', pool: notesOn('treble', 'C4', 'C5') },
  { id: 'r3', title: 'Whole treble staff', note: 'C4 – G5', staff: 'treble', pool: notesOn('treble', 'C4', 'G5') },
  { id: 'r4', title: 'Bass: C3 to middle C', note: 'Bass clef · left hand', staff: 'bass', pool: notesOn('bass', 'C3', 'C4') },
  { id: 'r5', title: 'Whole bass staff', note: 'F2 – C4', staff: 'bass', pool: notesOn('bass', 'F2', 'C4') },
  { id: 'r6', title: 'Grand staff', note: 'Both clefs mixed · F2 – G5', staff: 'grand', pool: notesOn('grand', 'F2', 'G5') },
  { id: 'r7', title: 'Ledger lines', note: 'C2 – C6, notes above & below', staff: 'grand', pool: ledgerLinePool },
  { id: 'r8', title: 'Sharps & flats', note: 'Treble · C4 – C5', staff: 'treble', pool: notesOn('treble', 'C4', 'C5', { accidentals: true }) },
  { id: 'r9', title: 'Sharps & flats, grand staff', note: 'F2 – G5', staff: 'grand', pool: notesOn('grand', 'F2', 'G5', { accidentals: true }) },
  { id: 'r10', title: 'Phrases of 4 notes', note: 'Read ahead · no accidentals', staff: 'grand', phrase: 4, pool: notesOn('grand', 'F2', 'G5') },
  { id: 'r11', title: 'Phrases with accidentals', note: 'Full range C2 – C6', staff: 'grand', phrase: 4, pool: notesOn('grand', 'C2', 'C6', { accidentals: true }) },
]

export const FIND_LEVELS = [
  { id: 'f1', title: 'White keys', note: 'Any octave · C D E F G A B', octave: false, pool: () => naturalRange('C4', 'B4') },
  { id: 'f2', title: 'All 12 keys', note: 'Any octave · with ♯ and ♭', octave: false, pool: () => withAccidentals(naturalRange('C4', 'B4')) },
  { id: 'f3', title: 'White keys + octave', note: 'C3 – C5 · e.g. "E3"', octave: true, pool: () => naturalRange('C3', 'C5') },
  { id: 'f4', title: 'Every key + octave', note: 'C2 – C6 · with ♯ and ♭', octave: true, pool: () => withAccidentals(naturalRange('C2', 'C6')) },
]

export const LEVELS_BY_MODE = { read: READ_LEVELS, find: FIND_LEVELS }
