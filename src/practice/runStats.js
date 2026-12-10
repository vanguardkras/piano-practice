/** Helpers for showing the stats of looping exercises (scales, both hands). */

export const formatSeconds = (seconds) => `${seconds.toFixed(1)}s`

/** ' · 5 runs · best 0.8s' for the sidebar list (empty when never played). */
export function runInfo(stats) {
  if (!stats?.runs) return ''
  const best = stats.best !== null ? ` · best ${formatSeconds(stats.best)}` : ''
  return ` · ${stats.runs} run${stats.runs === 1 ? '' : 's'}${best}`
}

/** One entry of the "recent runs" line: '93%/0.9s' (plus '/40ms' when both hands played together). */
export function describeRun(run) {
  const spread = run.spreadMs !== null && run.spreadMs !== undefined ? `/${run.spreadMs}ms` : ''
  return `${Math.round(run.accuracy * 100)}%/${formatSeconds(run.seconds)}${spread}`
}
