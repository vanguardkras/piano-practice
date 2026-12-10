import { onMounted, onUnmounted } from 'vue'
import { usePianoStore } from '@/stores/piano'

/** Calls `handler(midi)` for every key press while the component is on screen. */
export function useKeyPresses(handler) {
  const piano = usePianoStore()
  let unsubscribe = null
  onMounted(() => (unsubscribe = piano.onKeyPress(handler)))
  onUnmounted(() => unsubscribe?.())
}
