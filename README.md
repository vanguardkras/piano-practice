# Note Reader

Learn to read notes, find keys, practise scales and coordinate both hands on the piano —
with a MIDI keyboard, or the on-screen / computer keyboard.

**Live app:** https://vanguardkras.github.io/piano-practice/ (use Chrome or Edge for MIDI)

## Modes

| Mode | What you do |
|---|---|
| Read notes | A note (or phrase) on the staff → play it. 11 levels, rounds of 20, pass to unlock the next |
| Find keys | A note name → find the key. 4 levels |
| Scales | 20 major / minor scales, right, left or both hands, looping, with fingering and run stats |
| Both hands | Coordination exercises: alternating, parallel, contrary, melody with bass, scales together |

A 💡 Tips dropdown in the header has mnemonics (“Every Good Boy Does Fine”, FACE …) and hints.

## Run

```sh
npm install
npm run dev      # development server at http://localhost:5173
npm run build    # dist/index.html: one self-contained file, opens with a double-click
```

Pushing to `main` deploys to GitHub Pages.

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — how the code is organised, data flow, state, the two exercise engines
- [docs/PRACTICE-RULES.md](docs/PRACTICE-RULES.md) — exactly how each mode behaves and is scored
- [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) — setup, conventions, recipes (add a level, scale, exercise, tip, mode), testing
