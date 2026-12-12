# Development guide

## Setup

```sh
npm install
npm run dev       # http://localhost:5173, reloads on save
npm run build     # dist/index.html — one self-contained file
npm run preview   # serve the built app locally
```

Use **Chrome or Edge** for MIDI (Web MIDI). Without a MIDI keyboard, click the on-screen keys
or use the computer keyboard (`A W S E D F T G Y H U J K`, `Z`/`X` for octave).

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds and publishes to
GitHub Pages: https://vanguardkras.github.io/piano-practice/

## Code conventions

- **Keep layers separate** (see [ARCHITECTURE.md](ARCHITECTURE.md)): music theory and rules in
  `src/music` / `src/practice` as plain JS; logic in composables; components only display.
- `<script setup>` everywhere; props are declared with types and a short comment on what they mean.
- Every module and non-obvious function starts with a short doc comment saying *what* it is for.
- Names over comments: `notesInRange`, `scoreRound`, `HANDS_TOGETHER_MS`, not abbreviations.
- Magic numbers become named constants at the top of the file.
- Styling with Tailwind classes; colours only through the theme tokens (`text-muted`,
  `bg-panel`, `var(--good)` …) so dark mode keeps working.
- Imports use the `@/` alias for `src/`.

## Recipes

### Add a level to *Read notes* or *Find keys*

Add an entry to `READ_LEVELS` or `FIND_LEVELS` in `src/music/levels.js`:

```js
{ id: 'r12', title: 'High treble', note: 'C5 – C6', staff: 'treble', pool: notesOn('treble', 'C5', 'C6') }
```

- `id` must be unique and never change (it keys saved progress).
- `pool()` returns the notes that can be asked; add `weight` to a note to ask it more often.
- `phrase: 4` shows 4 notes at once; `octave: true/false` decides octave matching in *Find keys*.

### Add a scale

1. Add its name to `SCALE_GROUPS` in `src/music/scales.js` (`'E harmonic'`, `'C# minor'` …).
2. If its fingering is not the default (`12312345` right, `54321321` left), add it to `FINGERINGS`.

Everything else (key signature, sidebar entry, both-hands version, stats) follows automatically.

### Add a *Both hands* exercise

Add an entry to `COORDINATION_EXERCISES` in `src/music/coordination.js`:

```js
{
  id: 'hands:my-exercise',          // unique, keys saved stats
  group: 'Optional new heading',
  title: 'Short name',
  note: 'One-line description',
  how: 'Instruction shown above the staff',
  steps: [step(left('C3', 5), right('C4', 1)), step(right('D4', 2))],
  signature: { F: 1 },              // optional key signature
}
```

`step(...)` takes the notes pressed together; `left()` / `right()` give a note its clef, hand and finger.

### Add a tip

Add an item to a section in `src/music/tips.js`. An optional `example` draws a small labelled
staff: `example('treble', [['E4', 'E'], ['G4', 'G']])`.

### Add a new practice mode

1. Put its content in `src/music/` (plain data / functions).
2. Write a composable in `src/composables/`. For anything that loops through keys, build
   `steps` and use `useStepPractice` — you get scoring, hints, extra-key detection, staff
   notes and finger badges for free.
3. Create a view in `src/views/` using `PracticeLayout`, `PromptCard`, `MusicStaff`,
   `RunStatsPanel` and `KeyboardPanel`.
4. Add a route with `meta: { label: 'Tab name' }` in `src/router/index.js`; it appears as a tab.
5. Add its last-selected index to `levelIndex` defaults in `src/stores/progress.js`.

### Change saved data

Settings and progress are saved in `localStorage` (`noteReader.settings`, `noteReader.progress`).
New top-level keys are picked up from the defaults automatically. When renaming a key or
changing its shape, add a migration next to the existing one at the top of
`src/stores/progress.js`, so players keep their history.

## Testing

There is no automated test suite yet. Changes are checked in the browser with the dev server:

- Play with the computer keyboard or click the on-screen keys.
- To simulate MIDI input from the browser console:
  ```js
  const pinia = document.querySelector('#app').__vue_app__.config.globalProperties.$pinia
  pinia._s.get('piano').press(60, 'midi')   // middle C
  ```
  Space presses out (> 60 ms apart) unless you mean to test keys pressed together.
- Reset saved data: *Reset all progress* in the sidebar, or remove the `noteReader.*` keys
  from `localStorage`.
- Run `npm run build` before committing to catch template and import errors.

Good candidates for unit tests if a test runner (e.g. Vitest) is added: `src/music/*`
(scale spelling, key signatures, fingerings) and `src/practice/*` (scoring, picking).

## Known limits

- Web MIDI only works in Chromium browsers (Chrome, Edge, Opera).
- Clef symbols depend on a font; `ClefSign` rescales them, but very unusual fonts may still look off.
- Progress lives in one browser's `localStorage`; it does not sync between devices.
