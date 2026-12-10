import { toRefs } from 'vue'
import { defineStore } from 'pinia'
import { persistedState } from '@/utils/storage'

const DEFAULTS = {
  showKeyNames: true, // note names printed on the on-screen keys
  exactOctave: true, // reading modes: the octave must match
  sound: true, // play a tone for on-screen / computer-keyboard input
  showFingering: true, // scales: finger numbers on the staff and keys
  hand: 'right', // scales: 'right' (treble clef) or 'left' (bass clef)
  lowestKey: 36, // range of the user's keyboard (C2 – C6 by default)
  highestKey: 84,
}

export const useSettingsStore = defineStore('settings', () => {
  const settings = persistedState('settings', DEFAULTS)

  /** Only ask for notes that exist on the user's keyboard (keep everything if none would be left). */
  function notesInRange(notes) {
    const playable = notes.filter((n) => n.midi >= settings.lowestKey && n.midi <= settings.highestKey)
    return playable.length ? playable : notes
  }

  function setKeyboardRange(a, b) {
    settings.lowestKey = Math.min(a, b)
    settings.highestKey = Math.max(a, b)
  }

  return { ...toRefs(settings), notesInRange, setKeyboardRange }
})
