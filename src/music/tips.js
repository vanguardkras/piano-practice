import { parseNote } from './notes'

/**
 * Learning tips shown in the header's "Tips" dropdown.
 * A tip may have an `example` drawn on a small staff:
 *   { staff: 'treble' | 'bass' | 'grand', notes: [['E4', 'E'], …] } — note name and the label under it.
 * `modes` lists the practice modes (route names) whose tab opens first for that section.
 */

/** ['E4', 'E', 'treble'] → a labelled note for <MusicStaff> */
const labelled = (staff) => ([name, label, clef]) => ({ ...parseNote(name), clef: clef ?? staff, label })
const example = (staff, notes) => ({ staff, notes: notes.map(labelled(staff)) })

export const TIP_SECTIONS = [
  {
    id: 'reading',
    title: 'Reading',
    modes: ['read'],
    tips: [
      {
        title: 'Treble clef lines: E G B D F',
        text: '“Every Good Boy Does Fine”, from the bottom line up.',
        example: example('treble', [['E4', 'E'], ['G4', 'G'], ['B4', 'B'], ['D5', 'D'], ['F5', 'F']]),
      },
      {
        title: 'Treble clef spaces: F A C E',
        text: 'The spaces spell “FACE”, from the bottom up.',
        example: example('treble', [['F4', 'F'], ['A4', 'A'], ['C5', 'C'], ['E5', 'E']]),
      },
      {
        title: 'Bass clef lines: G B D F A',
        text: '“Good Boys Do Fine Always”, from the bottom line up.',
        example: example('bass', [['G2', 'G'], ['B2', 'B'], ['D3', 'D'], ['F3', 'F'], ['A3', 'A']]),
      },
      {
        title: 'Bass clef spaces: A C E G',
        text: '“All Cows Eat Grass”, from the bottom up.',
        example: example('bass', [['A2', 'A'], ['C3', 'C'], ['E3', 'E'], ['G3', 'G']]),
      },
      {
        title: 'Landmark notes',
        text:
          'The treble clef curls around G4 (it is a “G clef”). The two dots of the bass clef sit around F3 ' +
          '(an “F clef”). Middle C (C4) sits on one short line between the two staves. Find a landmark, then count steps from it.',
        example: example('grand', [['G4', 'G4', 'treble'], ['C4', 'C4', 'treble'], ['C4', 'C4', 'bass'], ['F3', 'F3', 'bass']]),
      },
      {
        title: 'Steps and skips',
        text:
          'From a line to the next space is a step: the next letter (E → F). From a line to the next line is a skip: ' +
          'one letter is jumped (E → G). The music alphabet is only A to G, then it starts again.',
      },
      {
        title: 'Ledger lines',
        text:
          'Short lines above or below the staff carry on the same line / space pattern. Above the treble staff: ' +
          'G5 (space), A5 (1 line), C6 (2 lines). Below the bass staff: F2 (space), E2 (1 line), C2 (2 lines).',
        example: example('treble', [['G5', 'G5'], ['A5', 'A5'], ['B5', 'B5'], ['C6', 'C6']]),
      },
    ],
  },
  {
    id: 'keyboard',
    title: 'Keyboard',
    modes: ['find'],
    tips: [
      {
        title: 'Use the black keys as a map',
        text:
          'Black keys come in groups of 2 and 3. C is the white key just left of the group of 2. ' +
          'F is the white key just left of the group of 3.',
      },
      {
        title: 'Keys between the black keys',
        text: 'D sits between the 2 black keys. G and A sit between the 3 black keys (G on the left, A on the right).',
      },
      {
        title: 'Middle C and octave numbers',
        text:
          'Middle C is C4: the C nearest the middle of a full keyboard (it has a dot on the on-screen keyboard). ' +
          'The octave number goes up at every C, so B3 is right next to C4.',
      },
      {
        title: 'Same letter, many keys',
        text: 'Every letter repeats every 7 white keys (12 keys counting black ones). That distance is an octave.',
      },
    ],
  },
  {
    id: 'sharps',
    title: 'Sharps & keys',
    modes: [],
    tips: [
      {
        title: '♯ sharp, ♭ flat, ♮ natural',
        text:
          'A sharp is the very next key to the right (a half step up), a flat the very next key to the left. ' +
          'So F♯ and G♭ are the same black key. A natural sign cancels a sharp or flat.',
      },
      {
        title: 'Order of sharps: F C G D A E B',
        text: '“Father Charles Goes Down And Ends Battle”. Sharps are always added in this order.',
      },
      {
        title: 'Order of flats: B E A D G C F',
        text: '“Battle Ends And Down Goes Charles’ Father”: the sharps backwards.',
      },
      {
        title: 'Which major key is it?',
        text:
          'Sharps: the last sharp + one half step up is the key (F♯ → G major, C♯ → D major). ' +
          'Flats: the second-to-last flat is the key (B♭ E♭ → B♭ major). One flat is F major; nothing is C major.',
      },
      {
        title: 'Key signatures last the whole piece',
        text: 'A sharp or flat in the key signature applies to that letter in every octave, until the key changes.',
      },
    ],
  },
  {
    id: 'scales',
    title: 'Scales',
    modes: ['scales'],
    tips: [
      {
        title: 'Major scale pattern',
        text:
          'Whole, whole, half, whole, whole, whole, half (W W H W W W H). The half steps fall between notes 3–4 and 7–8. ' +
          'Start on any key, follow the pattern, and you get that major scale.',
      },
      {
        title: 'Minor scales',
        text:
          'Every major key has a relative minor starting on its 6th note, with the same key signature (C major ↔ A minor). ' +
          'Harmonic minor raises the 7th note by a half step (G♯ in A minor).',
      },
      {
        title: 'Finger numbers',
        text: '1 = thumb, 2 = index, 3 = middle, 4 = ring, 5 = pinky — the same on both hands.',
      },
      {
        title: 'Thumb under, finger over',
        text:
          'Right hand going up: the thumb passes under after finger 3 (or 4). Going down, finger 3 or 4 crosses over the thumb. ' +
          'Move the thumb early and keep the wrist level, so there is no bump in the sound.',
      },
      {
        title: 'Find the 4th finger',
        text: 'Finger 4 is used once per octave. Know where it goes (B in C major, right hand) and the rest follows.',
      },
      {
        title: 'Slow and even first',
        text: 'Even notes at a slow speed beat fast, uneven ones. Speed comes by itself once the fingering is automatic.',
      },
    ],
  },
  {
    id: 'hands',
    title: 'Both hands',
    modes: ['hands'],
    tips: [
      {
        title: 'Hands alone first',
        text: 'Play each hand alone until it feels automatic. Only then put the hands together, slowly.',
      },
      {
        title: 'Mirror image',
        text:
          'The hands are mirror images: in contrary motion both hands use the same finger numbers at the same time, ' +
          'which is why it often feels easier than parallel motion.',
      },
      {
        title: 'Thumbs cross at different moments',
        text:
          'In C major hands together, the right thumb passes under to F while the left hand crosses finger 3 over to A. ' +
          'Practise just that spot slowly.',
      },
      {
        title: 'Read the bass first',
        text: 'The left hand is usually the weaker reader. Name the bass note first, then the treble note above it.',
      },
      {
        title: 'Eyes on the music',
        text: 'Try not to look down. Feel the black-key groups with your fingers to find your place.',
      },
    ],
  },
]

/** The section to open first for a practice mode. */
export const tipSectionFor = (mode) => TIP_SECTIONS.find((section) => section.modes.includes(mode))?.id ?? 'reading'
