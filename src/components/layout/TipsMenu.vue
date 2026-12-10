<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { NButton, NPopover, NScrollbar, NTabPane, NTabs } from 'naive-ui'
import MusicStaff from '@/components/staff/MusicStaff.vue'
import { TIP_SECTIONS, tipSectionFor } from '@/music/tips'

/** "💡 Tips" button in the header: mnemonics and hints, opening on the section for the current mode. */
const route = useRoute()
const section = ref(tipSectionFor(route.name))

// When the mode changes, the next time the tips open they start on its section
watch(() => route.name, (mode) => (section.value = tipSectionFor(mode)))
</script>

<template>
  <NPopover trigger="click" placement="bottom-end" :show-arrow="false" class="!p-0">
    <template #trigger>
      <NButton size="small" secondary>💡 Tips</NButton>
    </template>

    <div class="w-[min(560px,calc(100vw-32px))]">
      <NTabs v-model:value="section" type="line" size="small" class="px-3 pt-1">
        <NTabPane v-for="tab in TIP_SECTIONS" :key="tab.id" :name="tab.id" :tab="tab.title">
          <NScrollbar class="max-h-[65vh]">
            <ul class="flex flex-col gap-4 pr-3 pb-3">
              <li v-for="tip in tab.tips" :key="tip.title">
                <p class="font-semibold">{{ tip.title }}</p>
                <p class="text-sm text-muted">{{ tip.text }}</p>
                <div v-if="tip.example" class="mt-1" :class="tip.example.staff === 'grand' ? 'h-44' : 'h-28'">
                  <MusicStaff :staff="tip.example.staff" :notes="tip.example.notes" />
                </div>
              </li>
            </ul>
          </NScrollbar>
        </NTabPane>
      </NTabs>
    </div>
  </NPopover>
</template>
