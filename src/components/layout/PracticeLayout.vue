<script setup>
import { NScrollbar } from 'naive-ui'
import ModeTabs from './ModeTabs.vue'
import SettingsPanel from './SettingsPanel.vue'

/** Page layout: sidebar (mode tabs, the `sidebar` slot, settings) and the practice area (default slot). */
</script>

<template>
  <div class="mx-auto grid h-full min-h-0 w-full max-w-[1800px] gap-3.5 px-5 py-3 max-lg:h-auto lg:grid-cols-[260px_1fr]">
    <aside class="panel flex min-h-0 flex-col gap-3 !px-0">
      <ModeTabs class="px-3.5" />
      <!-- only the list and settings scroll; the mode tabs stay in place -->
      <NScrollbar class="min-h-0 flex-1">
        <div class="flex min-h-full flex-col gap-3 px-3.5">
          <slot name="sidebar" />
          <SettingsPanel class="mt-auto" />
        </div>
      </NScrollbar>
    </aside>
    <section class="flex min-h-0 min-w-0 flex-col gap-3 max-lg:min-h-[85vh]">
      <slot />
    </section>
  </div>
</template>
