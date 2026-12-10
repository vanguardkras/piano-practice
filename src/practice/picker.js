/**
 * Chooses which notes to ask next. Notes you get wrong or answer slowly
 * come up more often (their "error" and "time" stats raise their weight).
 */

function weightOf(note, key, noteStats) {
  const stats = noteStats[key]
  const errorTendency = stats ? stats.error : 0.5 // 0 = always right, 1 = always wrong
  const slowness = stats ? Math.min(stats.seconds / 4, 1) : 0.5
  return (note.weight ?? 1) * (0.25 + 3 * errorTendency + slowness)
}

function pickWeighted(notes, keyOf, noteStats, avoidKey) {
  const weights = notes.map((note) => {
    const key = keyOf(note)
    return key === avoidKey ? 0 : weightOf(note, key, noteStats)
  })
  const total = weights.reduce((sum, w) => sum + w, 0)
  if (total <= 0) return notes[Math.floor(Math.random() * notes.length)]
  let roll = Math.random() * total
  for (let i = 0; i < notes.length; i++) {
    roll -= weights[i]
    if (roll <= 0) return notes[i]
  }
  return notes[notes.length - 1]
}

/**
 * Picks the notes for the next question.
 * - single note: one weighted pick, never the same as the previous question
 * - phrase: `length` notes on one clef, each a small step from the last
 */
export function pickNotes({ pool, length = 1, keyOf, noteStats, previousKey }) {
  if (length === 1) return [pickWeighted(pool, keyOf, noteStats, previousKey)]

  const clef = Math.random() < 0.5 ? 'treble' : 'bass'
  const sameClef = pool.filter((note) => note.clef === clef)
  const notesToUse = sameClef.length >= 2 ? sameClef : pool

  let current = pickWeighted(notesToUse, keyOf, noteStats, previousKey)
  const phrase = [current]
  while (phrase.length < length) {
    const nearby = notesToUse.filter((n) => Math.abs(n.d - current.d) <= 4 && n.midi !== current.midi)
    current = pickWeighted(nearby.length ? nearby : notesToUse, keyOf, noteStats, keyOf(current))
    phrase.push(current)
  }
  return phrase
}
