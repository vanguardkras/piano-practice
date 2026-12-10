import { computed, reactive, ref } from 'vue'
import { useSettingsStore } from '@/stores/settings'
import { hintKeys } from '@/practice/answers'

const FLASH_MS = 450

/**
 * Colours on the on-screen keyboard: a short green/red flash when a key is played,
 * and a yellow hint on the key(s) to play.
 * `marks` is { midi: 'good' | 'bad' | 'hint' }, ready for <PianoKeyboard :marks>.
 */
export function useKeyMarks() {
  const settings = useSettingsStore()
  const flashes = reactive({})
  const hint = ref(null) // { midi, anyOctave }
  const timers = {}

  function flash(midi, kind) {
    flashes[midi] = kind
    clearTimeout(timers[midi])
    timers[midi] = setTimeout(() => delete flashes[midi], FLASH_MS)
  }

  function showHint(midi, anyOctave = false) {
    hint.value = { midi, anyOctave }
  }

  function clearHint() {
    hint.value = null
  }

  const marks = computed(() => {
    const result = {}
    if (hint.value) {
      hintKeys(hint.value.midi, hint.value.anyOctave, settings.lowestKey, settings.highestKey)
        .forEach((midi) => (result[midi] = 'hint'))
    }
    return { ...result, ...flashes }
  })

  return { marks, flash, showHint, clearHint }
}
