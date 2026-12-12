# Practice rules

How each mode behaves and how it is scored. Constants live in `src/practice/answers.js` and
`src/practice/rounds.js`; change them there and update this page.

| Constant | Value | Meaning |
|---|---|---|
| `ROUND_SIZE` | 20 | Answers per round (*Read notes*, *Find keys*) |
| `ACCURACY_GOAL` | 0.9 | Share of first-try answers needed to pass a round |
| `speedGoal(level)` | 3 s, 2.5 s for phrases | Median answer time needed to pass |
| `MAX_ANSWER_SECONDS` | 10 | Longest time one answer counts for (a pause doesn't ruin stats) |
| `PRESSED_TOGETHER_MS` | 60 | Keys closer than this were pressed at the same time |
| `HANDS_TOGETHER_MS` | 150 | Max gap between the keys of one step for it to count as "together" |

## Common behaviour

- **Exact octave** (setting): when on, only the exact key counts; when off, any octave of the
  right note counts. *Find keys* levels decide this themselves; *Both hands* and both-hands
  scales always need the exact key.
- **Wrong key:** feedback names the key played and, in reading modes, whether the target is
  higher or lower. A wrong key in the right note but wrong octave gets its own message.
- **Hints:** after the 2nd wrong key on the same note/step, the target key(s) are highlighted
  in yellow on the on-screen keyboard (every octave of it when any octave counts).
- **Show answer** highlights the key(s) and counts as a mistake.
- **Keyboard range:** only notes between `lowestKey` and `highestKey` are asked
  (*Set my keyboard range* calibrates it by pressing the lowest and highest key).

## Read notes / Find keys — rounds

- One question at a time: a note on the staff (*Read notes*) or a note name (*Find keys*).
  Phrase levels show 4 notes on one clef, each within 4 diatonic steps of the previous.
- The next question appears 250 ms after a correct answer (450 ms after a phrase).
- **First try** means no wrong key on that note. Every answer's time is measured from when
  the note appeared.
- After 20 answers a result overlay shows:
  - ✅/❌ right on first try (need ≥ 90%)
  - ✅/❌ typical (median) answer time (need ≤ the level's speed goal)
  - Pass → *Next level* (or switch to the next mode after the last level); not yet → *Try again*
    or *Easier level*.
- **Which note comes next** (`practice/picker.js`): each note's weight is
  `weight × (0.25 + 3 × errorTendency + slowness)`, where `errorTendency` and `seconds` are
  running averages (30% new answer, 70% history) and `slowness = min(seconds / 4, 1)`.
  The previous question's note is never repeated. Ledger-line notes in the *Ledger lines*
  level have weight 2.5.
- The sidebar's ✓ marks levels passed at least once.

## Scales and Both hands — looping steps

- The exercise is a list of steps; each step is one key (one hand) or two keys (both hands).
- Steps are played in order. When the last step is played the exercise starts again with no
  pause. The previous run's summary stays on screen while the next run is played.
- A step is **clean** when all of these hold:
  1. no wrong key was pressed during the step,
  2. no extra key was pressed within `PRESSED_TOGETHER_MS` of completing it,
  3. for two-key steps: the keys came within `HANDS_TOGETHER_MS` of each other.
- A run's **accuracy** is clean steps / all steps; a run is **clean** at 100%.
- **Time per step** is measured from the end of the previous step to the first key of this one.
- **Hands apart** is the average gap between the two keys of two-key steps.
- The run summary is green only for a clean run, red otherwise.
- Stats per exercise (and hand, for scales): runs played, clean runs, best time per step of a
  clean run, and the last 50 runs (`progress.practiceRuns`).

### Scales

- 20 scales: 12 major, 4 natural minor, 4 harmonic minor; one octave up and back (15 steps).
- Hand: **Right** (treble, octave 4), **Left** (bass; octave 3 for C–E, octave 2 for F–B),
  **Both** (grand staff, both of the above together).
- Written with the key signature; only accidentals that differ from it are drawn
  (e.g. the raised 7th of harmonic minor).
- Fingerings are the standard one-octave fingerings in `FINGERINGS` (`src/music/scales.js`);
  harmonic minor uses the natural-minor fingering.

### Both hands

- Five-finger position (C): alternating hands, parallel motion, contrary motion, melody with bass.
- Scales hands together: C, G, D, F major; C major in contrary motion.
