import { ref } from 'vue'
import { defineStore } from 'pinia'
import { midiName } from '@/music/notes'
import { playTone } from '@/utils/synth'
import { useSettingsStore } from './settings'

/**
 * The input hub. Every key press — from the MIDI keyboard, the on-screen keyboard
 * or the computer keyboard — goes through `press()` and is passed on to whoever
 * listens (the current exercise).
 */
export const usePianoStore = defineStore('piano', () => {
  const settings = useSettingsStore()

  const midiStatus = ref('Checking MIDI…')
  const midiConnected = ref(false)
  const lastPlayed = ref(null)
  const computerOctave = ref(4)

  // Keyboard-range calibration: press the lowest key, then the highest key
  const calibrationStep = ref(null) // null | 'lowest' | 'highest'
  const calibrationMessage = ref('')
  let calibrationLowest = null

  const listeners = new Set()

  /** Subscribe to key presses. Returns an unsubscribe function. */
  function onKeyPress(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  function press(midi, source) {
    if (source !== 'midi' && settings.sound) playTone(midi)
    lastPlayed.value = midi
    if (calibrationStep.value) return continueCalibration(midi)
    listeners.forEach((listener) => listener(midi))
  }

  function startCalibration() {
    calibrationStep.value = 'lowest'
    calibrationMessage.value = 'Press the LOWEST key on your keyboard…'
  }

  function continueCalibration(midi) {
    if (calibrationStep.value === 'lowest') {
      calibrationLowest = midi
      calibrationStep.value = 'highest'
      calibrationMessage.value = `Lowest: ${midiName(midi)}. Now press the HIGHEST key…`
      return
    }
    settings.setKeyboardRange(calibrationLowest, midi)
    calibrationStep.value = null
    calibrationMessage.value = `Saved: ${midiName(settings.lowestKey)} – ${midiName(settings.highestKey)}.`
  }

  function setMidiStatus(text, connected) {
    midiStatus.value = text
    midiConnected.value = connected
  }

  return {
    midiStatus,
    midiConnected,
    lastPlayed,
    computerOctave,
    calibrationStep,
    calibrationMessage,
    onKeyPress,
    press,
    startCalibration,
    setMidiStatus,
  }
})
