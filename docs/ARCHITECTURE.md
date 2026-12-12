# Architecture

Note Reader is a client-only Vue 3 app. There is no backend: everything runs in the browser,
input comes from Web MIDI (or the on-screen / computer keyboard), and progress is kept in
`localStorage`.

**Stack:** Vue 3 (`<script setup>`), Vue Router (hash history), Pinia, Tailwind CSS v4,
Naive UI (only a few widgets: scrollbar, popover, tabs, button), Vite with `vite-plugin-singlefile`.

## Layers

The code is split so that each layer only depends on the ones below it:

```
views/            pages, one per practice mode; wire composables to components
  └ components/   presentational pieces (staff, keyboard, cards, meters); props in, events out
  └ composables/  exercise logic and input (Vue reactivity, no markup)
      └ stores/   Pinia: settings, saved progress, the key-press hub
      └ practice/ rules: answer checking, next-note picking, scoring (plain JS)
      └ music/    music theory and exercise content (plain JS, no Vue)
      └ utils/    storage and sound helpers
```

`music/` and `practice/` are plain JavaScript with no Vue imports, so they can be read and
tested in isolation.

## Folder map

| Path | What it holds |
|---|---|
| `src/main.js` | Creates the app, installs Pinia and the router |
| `src/App.vue` | Header + router view; starts MIDI and computer-keyboard input; Naive UI theme provider |
| `src/router/index.js` | Routes. A route with `meta.label` becomes a mode tab, in route order |
| `src/music/notes.js` | Note model, names, ranges, clef assignment, MIDI ⇄ note |
| `src/music/staff.js` | Staff geometry: line positions, ledger lines, stems, key-signature positions |
| `src/music/levels.js` | Levels for *Read notes* and *Find keys* |
| `src/music/scales.js` | Scale building, key signatures, fingerings, `scaleSteps()`, the scale list |
| `src/music/coordination.js` | *Both hands* exercises |
| `src/music/tips.js` | Content of the 💡 Tips dropdown |
| `src/practice/answers.js` | Timing constants, `isCorrectKey`, wrong-key messages, hint keys |
| `src/practice/picker.js` | Weighted choice of the next note(s) for rounds |
| `src/practice/rounds.js` | Round size, pass criteria, `scoreRound()` |
| `src/practice/runStats.js` | Formatting helpers for looping-exercise stats |
| `src/stores/settings.js` | User settings (persisted) |
| `src/stores/progress.js` | Levels passed, per-note stats, per-exercise run history (persisted) |
| `src/stores/piano.js` | Key-press hub, MIDI status, keyboard-range calibration |
| `src/composables/useNoteExercise.js` | Round engine for *Read notes* / *Find keys* |
| `src/composables/useStepPractice.js` | Looping step engine for *Scales* / *Both hands* |
| `src/composables/useScaleExercise.js`, `useCoordinationExercise.js` | Feed exercises into the step engine |
| `src/composables/useMidiInput.js`, `useComputerKeyboard.js` | Input sources |
| `src/composables/useKeyPresses.js` | Subscribe a component to key presses while it is mounted |
| `src/composables/useKeyMarks.js` | Green/red flashes and yellow hints on the on-screen keyboard |
| `src/components/staff/` | `MusicStaff` (the whole staff), `StaffNote`, `ClefSign`, `AccidentalSign` |
| `src/components/keyboard/` | `PianoKeyboard` (SVG keys), `KeyboardPanel` (keyboard + help line) |
| `src/components/practice/` | Prompt card, feedback, actions, result overlay, meters, run stats |
| `src/components/layout/` | Header, mode tabs, sidebar layout, level list, settings, tips menu |
| `src/views/` | `NotesPracticeView` (read + find), `ScalesView`, `CoordinationView` |

## How a key press flows

```
MIDI keyboard ─┐
on-screen key ─┼─► piano.press(midi, source) ─► (calibrating? → set range)
computer key  ─┘          │                          
                          └─► every listener registered with piano.onKeyPress()
                                   └─► the current exercise's handleKey(midi)
```

- `stores/piano.js` is the only entry point for input. It plays a tone for non-MIDI input
  (when *Sound* is on), records `lastPlayed`, handles range calibration, then notifies listeners.
- An exercise composable calls `useKeyPresses(handleKey)`, which subscribes on mount and
  unsubscribes on unmount, so only the visible page reacts.
- MIDI: `useMidiInput` listens to every connected input and re-attaches when devices are
  plugged in or out. Only "note on" with velocity > 0 counts.

## The two exercise engines

### Rounds — `useNoteExercise(mode)` (*Read notes*, *Find keys*)

- A **question** is one note (or a phrase of 4 for phrase levels) picked by `practice/picker.js`.
- Answers are collected into a **round** of `ROUND_SIZE` (20). When it is full, `scoreRound()`
  decides pass / not yet and the result overlay is shown.
- Per-note stats (`progress.noteStats[mode]`) are updated after every answer; the picker uses
  them so weak and slow notes come up more often.

### Steps — `useStepPractice({ steps, statsKey, exactOctave })` (*Scales*, *Both hands*)

- An exercise is a list of **steps**; a step is `{ notes: [note, …] }`, the keys to press
  together. Notes may carry `finger`, `hand` and `clef`.
- When every note of a step is pressed, the step is complete. When the last step is complete
  the exercise **restarts immediately** and the finished **run** is scored a moment later
  (`PRESSED_TOGETHER_MS`), so an extra key pressed with the last note still counts.
- Runs are saved with `progress.recordRun(statsKey, …)` and never "pass" — they loop forever.
- The engine also produces `staffNotes` (every step is a staff column) and `keyFingers`
  (finger badges for the on-screen keyboard), so views stay thin.

To add a new looping exercise type, build its `steps` and hand them to `useStepPractice`.

See [PRACTICE-RULES.md](PRACTICE-RULES.md) for the exact scoring rules.

## State and persistence

Two Pinia stores are persisted through `utils/storage.js` (`persistedState(key, defaults)`):
a reactive object that loads from and saves to `localStorage` on every change.

| localStorage key | Store | Contents |
|---|---|---|
| `noteReader.settings` | `settings` | `showKeyNames`, `exactOctave`, `sound`, `showFingering`, `hand` (`right`/`left`/`both`), `lowestKey`, `highestKey` |
| `noteReader.progress` | `progress` | `levelIndex` per mode, `passedLevels`, `noteStats` per mode, `practiceRuns` per exercise |

Stored data is shallow-merged with the defaults, so new top-level keys appear automatically.
Renamed or nested keys need a small migration at the top of the store (see `scaleRuns` →
`practiceRuns` in `stores/progress.js`).

`practiceRuns` keys: scales use `scale:<spec>:<hand>` (e.g. `scale:G major:both`),
Both-hands exercises use their `id` (e.g. `hands:parallel`).

## Notes and the staff

- A note is `{ letter, octave, acc, d, midi, clef? }`. `d` is the diatonic index
  (`octave * 7 + letter index`) and decides the vertical position; `midi` is the key number
  (middle C = C4 = 60). Spelling matters: F♯4 and G♭4 share `midi` 66 but sit on different lines.
- `MusicStaff` draws treble, bass or grand staff. Notes are placed in **columns** (`note.column`,
  default = index); notes sharing a column are drawn one above the other. `layout="centered"`
  is for a few notes, `layout="even"` spreads many notes evenly after the key signature.
- Clef glyphs come from a font (Noto Music, falling back to Segoe UI Symbol); `ClefSign`
  measures the glyph after rendering and scales it to fit the staff, because fonts differ.
- Sharps, flats and naturals are drawn with SVG lines, not font glyphs.

## Styling

- Colours are CSS variables in `src/style.css` (`--bg`, `--panel`, `--ink`, `--muted`, `--accent`,
  `--good`, `--bad`, …) with a dark-mode override. `@theme inline` exposes them to Tailwind as
  `bg-panel`, `text-muted`, `border-line`, and so on. SVG uses the variables directly
  (`fill="var(--staff)"`).
- `.panel`, `.btn` and `.btn-primary` are the shared component classes.
- Naive UI follows the system theme through `NConfigProvider` in `App.vue`.
- Desktop (≥ `lg`): the page fills the window exactly, only the sidebar scrolls.
  Narrower screens stack and scroll normally.

## Build and deployment

- `vite-plugin-singlefile` inlines all JS and CSS into `dist/index.html`, so the build opens
  from disk with a double-click (browsers block separate module files on `file://`).
- Hash routing (`#/read`) works without server rewrites, on `file://` and GitHub Pages alike.
- `.github/workflows/deploy.yml` builds and publishes to GitHub Pages on every push to `main`.
