import { toRefs } from 'vue'
import { defineStore } from 'pinia'
import { persistedState } from '@/utils/storage'

const DEFAULTS = {
  levelIndex: { read: 0, find: 0, scales: 0, hands: 0 }, // last selected level / exercise per mode
  passedLevels: {}, // levelId → true
  noteStats: { read: {}, find: {} }, // per mode: noteName → { error, seconds, count }
  // looping exercises (scales, both hands), per exercise and hand:
  // 'scale:C major:right' → { runs, clean, best, history: [{ accuracy, seconds, spreadMs }] }
  practiceRuns: {},
}

const blendIn = (average, value, weight = 0.3) => average * (1 - weight) + value * weight

export const useProgressStore = defineStore('progress', () => {
  const progress = persistedState('progress', DEFAULTS)
  // older saves may miss newer keys
  progress.levelIndex = { ...DEFAULTS.levelIndex, ...progress.levelIndex }
  progress.noteStats = { ...DEFAULTS.noteStats, ...progress.noteStats }
  if (progress.scaleRuns) {
    // renamed: scaleRuns → practiceRuns
    progress.practiceRuns = { ...progress.scaleRuns, ...progress.practiceRuns }
    delete progress.scaleRuns
  }

  /** Remembers how well a single note went, so weak notes come up more often. */
  function recordAnswer(mode, noteKey, firstTry, seconds) {
    const stats = (progress.noteStats[mode][noteKey] ??= { error: 0.5, seconds: 3, count: 0 })
    stats.error = blendIn(stats.error, firstTry ? 0 : 1)
    stats.seconds = blendIn(stats.seconds, seconds)
    stats.count++
  }

  /** Notes that are still often wrong. */
  function troubleNotes(mode, limit = 4) {
    return Object.entries(progress.noteStats[mode])
      .filter(([, s]) => s.count >= 2 && s.error > 0.3)
      .sort((a, b) => b[1].error - a[1].error)
      .slice(0, limit)
      .map(([name]) => name)
  }

  function markPassed(levelId) {
    progress.passedLevels[levelId] = true
  }

  /**
   * Saves one play-through of a looping exercise.
   * Returns the updated stats plus `clean` and `isNewBest` for this run.
   */
  function recordRun(key, { accuracy, seconds, spreadMs = null }) {
    const stats = (progress.practiceRuns[key] ??= { runs: 0, clean: 0, best: null, history: [] })
    const clean = accuracy === 1
    const isNewBest = clean && (stats.best === null || seconds < stats.best)
    stats.runs++
    if (clean) stats.clean++
    if (isNewBest) stats.best = seconds
    stats.history.push({ accuracy, seconds, spreadMs })
    if (stats.history.length > 50) stats.history.shift()
    return { ...stats, clean, isNewBest }
  }

  function resetAll() {
    Object.assign(progress, structuredClone(DEFAULTS))
  }

  return { ...toRefs(progress), recordAnswer, troubleNotes, markPassed, recordRun, resetAll }
})
