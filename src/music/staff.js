/**
 * Staff geometry shared by the staff components.
 * Positions are in SVG units; one line gap is 12 units, so each diatonic step is 6.
 */

export const LINE_GAP = 12
const STEP = LINE_GAP / 2

/** Diatonic index of the bottom line of each clef: E4 (treble) and G2 (bass). */
export const BOTTOM_LINE_D = { treble: 30, bass: 18 }

/** Diatonic index of the line the clef symbol curls around: G4 (treble) and F3 (bass). */
export const CLEF_LINE_D = { treble: 32, bass: 24 }

/** Top-line y of each visible staff, and the total drawing height. */
export function staffFrame(staff) {
  if (staff === 'grand') return { tops: { treble: 58, bass: 166 }, height: 262 }
  return { tops: { [staff]: 62 }, height: 172 }
}

/** y position of a diatonic step on a given clef. */
export function staffY(tops, clef, d) {
  const bottomY = tops[clef] + 4 * LINE_GAP
  return bottomY - (d - BOTTOM_LINE_D[clef]) * STEP
}

/** Diatonic positions of the ledger lines a note needs (above or below the staff). */
export function ledgerLines(note) {
  const bottom = BOTTOM_LINE_D[note.clef]
  const top = bottom + 8
  const lines = []
  for (let d = bottom - 2; d >= note.d; d -= 2) lines.push(d)
  for (let d = top + 2; d <= note.d; d += 2) lines.push(d)
  return lines
}

/** Notes below the middle line get an upward stem. */
export const stemGoesUp = (note) => note.d < BOTTOM_LINE_D[note.clef] + 4

export const isLedgerNote = (note) =>
  note.d < BOTTOM_LINE_D[note.clef] - 1 || note.d > BOTTOM_LINE_D[note.clef] + 9

/** Where the sharps / flats of a key signature sit (diatonic index), in standard order. */
export const KEY_SIGNATURE_D = {
  treble: { 1: [38, 35, 39, 36, 33, 37, 34], [-1]: [34, 37, 33, 36, 32, 35, 31] },
  bass: { 1: [24, 21, 25, 22, 19, 23, 20], [-1]: [20, 23, 19, 22, 18, 21, 17] },
}
