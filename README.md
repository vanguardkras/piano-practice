# Note Reader

Learn to read notes, find keys and practise scales on the piano, with a MIDI keyboard
(or the on-screen / computer keyboard).

Live app: https://vanguardkras.github.io/piano-practice/

## Run

```sh
npm install
npm run dev      # development server at http://localhost:5173
npm run build    # dist/index.html: one self-contained file, opens with a double-click
```

Use Chrome or Edge: they support Web MIDI.

## Code layout

| Folder | Contents |
|---|---|
| `src/music/` | Notes, levels, scales, key signatures, fingerings, staff positions (plain JS) |
| `src/practice/` | Answer checking, next-note picking, round scoring |
| `src/stores/` | Pinia stores: settings, saved progress, the key-press input hub |
| `src/composables/` | MIDI / computer-keyboard input, keyboard highlights, exercise logic |
| `src/components/` | Staff, keyboard, practice and layout components |
| `src/views/` | Pages: Read notes / Find keys, Scales |

Pushing to `main` deploys to GitHub Pages (`.github/workflows/deploy.yml`).
