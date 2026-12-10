<script setup>
import { computed } from 'vue'
import { describeRun, formatSeconds } from '@/practice/runStats'
import StatsPanel from './StatsPanel.vue'

/** Stats for a looping exercise: runs played, the last run, and the most recent runs. */
const props = defineProps({
  stats: { type: Object, required: true }, // { runs, clean, best, history }
  position: { type: Number, required: true }, // steps played in the current run
  length: { type: Number, required: true }, // steps in one run
})

const meters = computed(() => {
  const { runs, clean, best, history } = props.stats
  const last = history.at(-1)
  const played = Math.min(props.position, props.length)
  return [
    {
      label: 'Runs played',
      detail: `${clean} clean · this run ${played}/${props.length}`,
      value: String(runs),
      fraction: played / props.length,
    },
    {
      label: 'Last run: clean steps',
      value: last ? `${Math.round(last.accuracy * 100)}%` : '–',
      fraction: last?.accuracy ?? 0,
      ok: last?.accuracy === 1,
    },
    {
      label: 'Last run: time per step',
      detail: best !== null ? `best clean run ${formatSeconds(best)}` : '',
      value: last ? formatSeconds(last.seconds) : '–',
      fraction: last && best ? best / last.seconds : 0,
      ok: !!last && best !== null && last.seconds <= best,
    },
  ]
})

const footer = computed(() => {
  const recent = props.stats.history.slice(-8)
  if (!recent.length) return 'Play it through; it starts again automatically.'
  return `Recent runs: ${recent.map(describeRun).join(' · ')}`
})
</script>

<template>
  <StatsPanel :meters="meters" :footer="footer" />
</template>
