<script setup>
import { midiName } from '@/music/notes'
import { usePianoStore } from '@/stores/piano'
import TipsMenu from './TipsMenu.vue'

const piano = usePianoStore()
</script>

<template>
  <header class="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
    <div class="flex items-center gap-4">
      <h1 class="text-lg font-semibold">🎹 Note Reader</h1>
      <TipsMenu />
    </div>
    <div class="flex items-center gap-5 text-sm text-muted">
      <span v-if="piano.lastPlayed !== null">You played: {{ midiName(piano.lastPlayed) }}</span>
      <span class="flex items-center gap-1.5">
        <span class="size-2.5 rounded-full" :class="piano.midiConnected ? 'bg-good' : 'bg-muted'" />
        {{ piano.midiStatus }}
      </span>
    </div>
  </header>
</template>
