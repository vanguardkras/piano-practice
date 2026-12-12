# Note Reader — notes for AI assistants

Piano practice web app: Vue 3 + Vue Router + Pinia + Tailwind v4 + Naive UI, built with Vite
into a single `dist/index.html`. No backend; progress in `localStorage`.

Before changing code, read:
- `docs/ARCHITECTURE.md` — layers, folder map, key-press flow, the round engine and the step engine
- `docs/PRACTICE-RULES.md` — scoring rules and timing constants (keep it in sync with code changes)
- `docs/DEVELOPMENT.md` — conventions and recipes

Rules of thumb:
- Music theory and exercise content → `src/music/` (plain JS). Rules / scoring → `src/practice/`.
  Logic → composables. Components only display.
- Looping exercises go through `useStepPractice`; don't write a new key-handling loop.
- Level / exercise `id`s and `localStorage` shapes are user data: never rename without a migration.
- Colours only via theme tokens so dark mode keeps working.
- Verify in the browser (`npm run dev`) and run `npm run build` before committing.
- Update the docs when behaviour, constants or structure change.
