import { reactive, watch } from 'vue'

const PREFIX = 'noteReader.'

function load(key, defaults) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (raw) return { ...structuredClone(defaults), ...JSON.parse(raw) }
  } catch {
    // storage blocked or corrupted: fall back to defaults
  }
  return structuredClone(defaults)
}

function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // storage blocked (private window etc.): the app still works, it just won't remember
  }
}

/** A reactive object that is loaded from and saved to localStorage automatically. */
export function persistedState(key, defaults) {
  const state = reactive(load(key, defaults))
  watch(state, (value) => save(key, value), { deep: true })
  return state
}
