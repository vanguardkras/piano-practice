import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

/** The practice modes (routes with `meta.label`), in tab order, and the mode after the current one. */
export function usePracticeModes() {
  const router = useRouter()
  const route = useRoute()

  const modes = computed(() =>
    router.options.routes
      .filter((r) => r.meta?.label)
      .map((r) => ({ name: r.name, path: r.path, label: r.meta.label })),
  )

  const nextMode = computed(() => {
    const index = modes.value.findIndex((mode) => mode.path === route.path)
    return modes.value[(index + 1) % modes.value.length]
  })

  return { modes, nextMode, goTo: (mode) => router.push(mode.path) }
}
