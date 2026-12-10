<script setup>
import { usePianoStore } from '@/stores/piano'
import { useSettingsStore } from '@/stores/settings'
import PianoKeyboard from './PianoKeyboard.vue'

/** The on-screen keyboard (sized to the user's keyboard range) plus help for computer-keyboard play. */
defineProps({
  marks: { type: Object, default: () => ({}) },
  fingers: { type: Object, default: () => ({}) },
})

const piano = usePianoStore()
const settings = useSettingsStore()
</script>

<template>
  <div class="panel shrink-0 py-2.5">
    <PianoKeyboard
      :low="settings.lowestKey"
      :high="settings.highestKey"
      :show-names="settings.showKeyNames"
      :marks="marks"
      :fingers="fingers"
      @press="(midi) => piano.press(midi, 'screen')"
    />
    <p class="mt-1.5 text-center text-xs text-muted">
      No MIDI? Click the keys, or use your computer keyboard:
      <b>A W S E D F T G Y H U J K</b> = C to C · <b>Z / X</b> = octave down / up (now C{{ piano.computerOctave }})
    </p>
  </div>
</template>
