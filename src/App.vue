<script setup>
import { NConfigProvider, darkTheme, useOsTheme } from 'naive-ui'
import AppHeader from '@/components/layout/AppHeader.vue'
import { useComputerKeyboard } from '@/composables/useComputerKeyboard'
import { useMidiInput } from '@/composables/useMidiInput'

// Naive UI components follow the system light / dark setting, like the rest of the app
const osTheme = useOsTheme()

// Input sources live for the whole app; exercises subscribe to the piano store
useMidiInput()
useComputerKeyboard()
</script>

<template>
  <NConfigProvider :theme="osTheme === 'dark' ? darkTheme : null" abstract>
    <div class="flex h-full flex-col lg:overflow-hidden">
      <AppHeader />
      <main class="min-h-0 flex-1">
        <!-- key: /read and /find share a component, so force a fresh one per mode -->
        <RouterView :key="$route.path" />
      </main>
    </div>
  </NConfigProvider>
</template>
