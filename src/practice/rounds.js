/**
 * Rounds for the "Read notes" and "Find keys" modes: 20 answers, then a result.
 * Passing needs 90% right on the first try and a typical (median) answer time under the goal.
 */

export const ROUND_SIZE = 20
export const ACCURACY_GOAL = 0.9

/** Seconds per note needed to pass. */
export const speedGoal = (level) => (level.phrase ? 2.5 : 3)

const median = (values) => {
  if (!values.length) return null
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.floor((sorted.length - 1) / 2)]
}

/** answers: [{ ok, seconds }] */
export function scoreRound(answers, level) {
  const count = answers.length
  const accuracy = count ? answers.filter((a) => a.ok).length / count : 0
  const typicalSeconds = median(answers.map((a) => a.seconds))
  const goalSeconds = speedGoal(level)
  const accuracyOk = accuracy >= ACCURACY_GOAL
  const speedOk = typicalSeconds !== null && typicalSeconds <= goalSeconds
  return {
    count,
    accuracy,
    typicalSeconds,
    goalSeconds,
    accuracyOk,
    speedOk,
    finished: count >= ROUND_SIZE,
    passed: count >= ROUND_SIZE && accuracyOk && speedOk,
  }
}
