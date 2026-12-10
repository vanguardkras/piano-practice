import { onMounted, onUnmounted } from 'vue'
import { usePianoStore } from '@/stores/piano'

/** Computer keys → semitones above C (one octave and a bit, like a piano layout). */
const KEY_TO_SEMITONE = { a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12, o: 13, l: 14 }
const MIN_OCTAVE = 2
const MAX_OCTAVE = 6

/** Lets you play with the computer keyboard when no MIDI keyboard is connected. Z / X change octave. */
export function useComputerKeyboard() {
  const piano = usePianoStore()

  function onKeyDown(event) {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
    if (event.target instanceof HTMLInputElement) return
    const key = event.key.toLowerCase()
    if (key === 'z') piano.computerOctave = Math.max(MIN_OCTAVE, piano.computerOctave - 1)
    else if (key === 'x') piano.computerOctave = Math.min(MAX_OCTAVE, piano.computerOctave + 1)
    else if (key in KEY_TO_SEMITONE) {
      event.preventDefault()
      piano.press(12 * (piano.computerOctave + 1) + KEY_TO_SEMITONE[key], 'computer')
    }
  }

  onMounted(() => document.addEventListener('keydown', onKeyDown))
  onUnmounted(() => document.removeEventListener('keydown', onKeyDown))
}
