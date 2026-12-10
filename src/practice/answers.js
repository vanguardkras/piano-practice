import { midiName, pitchClassOfMidi } from '@/music/notes'

/** Longest time (seconds) one answer can count for, so a pause doesn't ruin the stats. */
export const MAX_ANSWER_SECONDS = 10

/** Keys pressed closer together than this (ms) were played at the same time, not one after another. */
export const PRESSED_TOGETHER_MS = 60

/** Both hands count as "together" when their keys are at most this far apart (ms). */
export const HANDS_TOGETHER_MS = 150

/** Is the played key the target? With `exactOctave` off, any octave of the right note counts. */
export function isCorrectKey(playedMidi, targetMidi, exactOctave) {
  return exactOctave ? playedMidi === targetMidi : playedMidi % 12 === targetMidi % 12
}

/**
 * Feedback for a wrong key.
 * - `showDirection`: say whether the target is higher or lower (reading modes)
 * - `revealName`: after repeated misses, name the target
 */
export function describeMiss({ playedMidi, targetMidi, exactOctave, showDirection, revealName }) {
  const played = midiName(playedMidi)
  let message
  if (playedMidi % 12 === targetMidi % 12) {
    const octaves = Math.round(Math.abs(playedMidi - targetMidi) / 12)
    const direction = playedMidi < targetMidi ? 'higher' : 'lower'
    message = `Right note, wrong octave: you played ${played}. Go ${octaves} octave${octaves > 1 ? 's' : ''} ${direction}.`
  } else if (showDirection) {
    message = `You played ${played}. The note is ${playedMidi < targetMidi ? 'higher' : 'lower'}.`
  } else {
    message = `That was ${exactOctave ? played : pitchClassOfMidi(playedMidi)}. Try again.`
  }
  if (revealName) message += ` Hint: it's ${revealName} (highlighted).`
  return message
}

/** Keys to highlight as a hint: just the target, or every octave of it. */
export function hintKeys(targetMidi, anyOctave, low, high) {
  if (!anyOctave) return [targetMidi]
  const keys = []
  for (let midi = low; midi <= high; midi++) if (midi % 12 === targetMidi % 12) keys.push(midi)
  return keys
}
