<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { LINE_GAP } from '@/music/staff'

/**
 * Treble or bass clef symbol. Fonts draw these glyphs at different sizes,
 * so after rendering the glyph is measured and scaled to fit the staff.
 */
const props = defineProps({
  clef: { type: String, required: true }, // 'treble' | 'bass'
  top: { type: Number, required: true }, // y of the staff's top line
})

const glyph = ref(null)
const transform = ref('')

// The box the symbol should fill (left edge, top, bottom)
const box = computed(() =>
  props.clef === 'treble'
    ? { x: 14, top: props.top - 17, bottom: props.top + 4 * LINE_GAP + 19 }
    : { x: 16, top: props.top - 1, bottom: props.top + 3 * LINE_GAP + 2 },
)

function fitToStaff() {
  const bounds = glyph.value?.getBBox()
  if (!bounds?.height) return
  const scale = (box.value.bottom - box.value.top) / bounds.height
  transform.value = `translate(${box.value.x - bounds.x * scale} ${box.value.top - bounds.y * scale}) scale(${scale})`
}

onMounted(() => {
  fitToStaff()
  document.fonts?.ready.then(fitToStaff) // refit once the music font has loaded
})
watch(() => [props.clef, props.top], () => nextTick(fitToStaff))
</script>

<template>
  <text
    ref="glyph"
    :transform="transform"
    x="0"
    y="0"
    font-size="60"
    font-family="'Noto Music', 'Segoe UI Symbol', serif"
    fill="var(--staff)"
  >{{ clef === 'treble' ? '𝄞' : '𝄢' }}</text>
</template>
