import { onMounted } from 'vue'
import { usePianoStore } from '@/stores/piano'

const NOTE_ON = 0x90

/** Connects every MIDI keyboard and sends its key presses to the piano store. */
export function useMidiInput() {
  const piano = usePianoStore()

  function handleMessage(event) {
    const [status, note, velocity] = event.data
    // "note on" with velocity 0 means "note off" on many keyboards
    if ((status & 0xf0) === NOTE_ON && velocity > 0) piano.press(note, 'midi')
  }

  function connectInputs(access) {
    const names = []
    access.inputs.forEach((input) => {
      input.onmidimessage = handleMessage
      names.push(input.name)
    })
    if (names.length) piano.setMidiStatus(`MIDI: ${names.join(', ')}`, true)
    else piano.setMidiStatus('No MIDI device found. Plug in your keyboard', false)
  }

  onMounted(async () => {
    if (!navigator.requestMIDIAccess) {
      piano.setMidiStatus('Web MIDI not supported here. Use Chrome or Edge', false)
      return
    }
    try {
      const access = await navigator.requestMIDIAccess()
      connectInputs(access)
      access.onstatechange = () => connectInputs(access) // keyboard plugged in / out
    } catch {
      piano.setMidiStatus('MIDI access was blocked. Allow it in the browser', false)
    }
  })
}
