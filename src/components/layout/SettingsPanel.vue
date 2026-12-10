<script setup>
import { computed } from 'vue'
import { midiName } from '@/music/notes'
import { usePianoStore } from '@/stores/piano'
import { useProgressStore } from '@/stores/progress'
import { useSettingsStore } from '@/stores/settings'

const settings = useSettingsStore()
const piano = usePianoStore()
const progress = useProgressStore()

const TOGGLES = [
  { key: 'showKeyNames', label: 'Show note names on keys' },
  { key: 'exactOctave', label: 'Exact octave required', hint: '(notes & scales)' },
  { key: 'sound', label: 'Sound for on-screen keys' },
  { key: 'showFingering', label: 'Show fingering', hint: '(scales)' },
]

const rangeText = computed(() => {
  const keys = settings.highestKey - settings.lowestKey + 1
  return `Keyboard: ${midiName(settings.lowestKey)} – ${midiName(settings.highestKey)} (${keys} keys)`
})

function resetProgress() {
  if (confirm('Reset all levels and statistics?')) {
    progress.resetAll()
    location.reload()
  }
}
</script>

<template>
  <div class="flex flex-col gap-1.5 border-t border-line pt-3 text-sm">
    <label v-for="toggle in TOGGLES" :key="toggle.key" class="flex cursor-pointer items-center gap-2">
      <input v-model="settings[toggle.key]" type="checkbox" class="accent-accent" />
      {{ toggle.label }}
      <span v-if="toggle.hint" class="text-xs text-muted">{{ toggle.hint }}</span>
    </label>

    <p class="text-xs text-muted">{{ rangeText }}</p>
    <p v-if="piano.calibrationMessage" class="text-xs font-semibold text-accent">{{ piano.calibrationMessage }}</p>
    <button class="cursor-pointer text-left text-xs text-muted underline" @click="piano.startCalibration()">
      Set my keyboard range (press lowest + highest key)
    </button>
    <button class="cursor-pointer text-left text-xs text-muted underline" @click="resetProgress">
      Reset all progress
    </button>
  </div>
</template>
