/*
 * The melody section (seventh character): five parts per genre on recorded instruments, written
 * over the same chords as the pack's basses. [step, MIDI note, length in steps].
 */
import { type CharacterRecipe, type RenderContext, line } from './recipes'
import {
  type Bank,
  BALAFON,
  CHIMES,
  EPIANO,
  FLUTE,
  GRAND,
  GUITAR,
  HARP,
  KALIMBA,
  MARIMBA,
  ORGAN,
  PIANO,
  SAX,
  VIBES,
  chord,
  instrument,
} from './sampleBanks'

type Notes = readonly (readonly [step: number, midi: number, length: number])[]
type Part = readonly [label: string, render: (c: RenderContext) => void]

const solo =
  (bank: Bank, notes: Notes) =>
  (c: RenderContext): void =>
    line(c, instrument(bank), notes)

/** Chords as [notes, hits]. */
const chords =
  (
    bank: Bank,
    parts: readonly (readonly [
      notes: readonly number[],
      hits: readonly (readonly [step: number, length: number])[],
    ])[],
  ) =>
  (c: RenderContext): void => {
    for (const [notes, hits] of parts) chord(c, bank, notes, hits)
  }

/** The same notes over and over, one every `every` steps, from `start` up to `end`. */
const arpeggio = (
  start: number,
  end: number,
  notes: readonly number[],
  every = 1,
  length = 4,
): Notes => {
  const out: [number, number, number][] = []
  for (let s = start, i = 0; s < end; s += every, i++) {
    out.push([s, notes[i % notes.length] as number, length])
  }
  return out
}

function melody(prefix: string, parts: readonly Part[]): CharacterRecipe {
  return {
    id: 'melody',
    role: 'melody',
    label: 'Melodía',
    sounds: parts.map(([label, render], i) => ({
      id: `${prefix}melody-${i + 1}`,
      label,
      render,
    })),
  }
}

/** D minor: Dm9 · Bbmaj7 · C. */
export const BOOM_BAP_MELODY = melody('', [
  [
    'Rhodes',
    chords(EPIANO, [
      [[53, 57, 60, 64], [[0, 5], [7, 3], [11, 4]]],
      [[53, 57, 58, 62], [[16, 5], [23, 2]]],
      [[52, 55, 60, 62], [[26, 5]]],
    ]),
  ],
  [
    'Saxo',
    solo(SAX, [
      [0, 69, 3], [3, 72, 2], [5, 69, 1], [6, 67, 2], [8, 65, 6],
      [18, 62, 2], [20, 65, 2], [22, 67, 3], [25, 69, 1], [26, 67, 5],
    ]),
  ],
  [
    'Arpa',
    solo(HARP, [
      ...arpeggio(0, 16, [62, 69, 72, 77, 76, 72, 69, 65], 2),
      ...arpeggio(16, 26, [62, 65, 70, 74, 69], 2),
      ...arpeggio(26, 32, [64, 67, 72], 2),
    ]),
  ],
  [
    'Flauta',
    solo(FLUTE, [
      [4, 74, 2], [6, 77, 2], [8, 76, 1], [9, 74, 1], [10, 72, 4],
      [20, 74, 2], [22, 77, 3], [25, 79, 1], [26, 76, 5],
    ]),
  ],
  [
    'Vibráfono',
    solo(VIBES, [
      [0, 74, 3], [3, 72, 3], [6, 69, 4], [11, 65, 2], [13, 67, 3],
      [16, 70, 3], [19, 69, 3], [22, 65, 4], [27, 67, 2], [29, 64, 3],
    ]),
  ],
]) // prettier-ignore

/** C minor: Cm · Ab · Bb. */
export const TRAP_MELODY = melody('trap-', [
  [
    'Campanas',
    solo(CHIMES, [
      [0, 79, 4], [3, 75, 3], [6, 72, 6], [11, 74, 3], [14, 75, 2],
      [16, 80, 4], [19, 75, 3], [22, 72, 5], [27, 74, 3], [30, 70, 2],
    ]),
  ],
  [
    'Flauta',
    solo(FLUTE, [
      [0, 72, 3], [3, 75, 3], [6, 74, 1], [7, 72, 5],
      [16, 80, 3], [19, 79, 3], [22, 75, 4], [27, 77, 2], [29, 74, 3],
    ]),
  ],
  [
    'Piano oscuro',
    solo(PIANO, [
      ...arpeggio(0, 16, [60, 63, 67, 63], 2),
      ...arpeggio(16, 27, [56, 60, 63], 2),
      [27, 58, 3], [29, 62, 3], [31, 65, 1],
    ]),
  ],
  [
    'Arpa',
    solo(HARP, [
      ...arpeggio(0, 16, [60, 67, 72, 75, 79, 75, 72, 67]),
      ...arpeggio(16, 27, [63, 68, 72, 75, 80, 75, 72, 68]),
      ...arpeggio(27, 32, [62, 65, 70, 74, 77]),
    ]),
  ],
  [
    'Kalimba',
    solo(KALIMBA, [
      [0, 72, 3], [2, 67, 3], [5, 75, 3], [8, 74, 3], [10, 67, 3], [13, 72, 3],
      [16, 72, 3], [18, 68, 3], [21, 75, 3], [24, 77, 3], [27, 74, 3], [30, 70, 2],
    ]),
  ],
]) // prettier-ignore

/** F minor: Fm · Db · Ab · Eb, half a bar each. */
const HOUSE_CHORDS = [[56, 60, 65], [56, 61, 65], [56, 60, 63], [55, 58, 63]] as const // prettier-ignore
export const HOUSE_MELODY = melody('house-', [
  [
    'Piano',
    (c) =>
      HOUSE_CHORDS.forEach((notes, i) =>
        chord(c, GRAND, [...notes, notes[0] + 12], [[i * 8, 2], [i * 8 + 3, 2], [i * 8 + 6, 2]]),
      ),
  ],
  [
    'Órgano',
    (c) =>
      HOUSE_CHORDS.forEach((notes, i) =>
        chord(c, ORGAN, notes, [[i * 8 + 2, 1.5], [i * 8 + 5, 1], [i * 8 + 6, 1.5]]),
      ),
  ],
  [
    'Rhodes',
    chords(EPIANO, [
      [[56, 60, 63, 67], [[0, 7]]],
      [[56, 60, 61, 65], [[8, 3], [11, 5]]],
      [[55, 60, 63, 68], [[16, 7]]],
      [[55, 58, 62, 65], [[24, 3], [27, 5]]],
    ]),
  ],
  [
    'Saxo',
    solo(SAX, [
      [2, 72, 2], [4, 68, 1], [5, 70, 1], [6, 72, 4], [11, 73, 2], [13, 72, 3],
      [18, 70, 2], [20, 68, 1], [21, 70, 1], [22, 68, 3], [26, 67, 2], [28, 63, 4],
    ]),
  ],
  [
    'Marimba',
    solo(MARIMBA, [
      [0, 77, 2], [3, 72, 2], [6, 68, 2], [8, 77, 2], [11, 73, 2], [14, 68, 2],
      [16, 75, 2], [19, 72, 2], [22, 68, 2], [24, 75, 2], [27, 70, 2], [30, 67, 2],
    ]),
  ],
]) // prettier-ignore

/** A minor: Am · F · C · G, half a bar each. */
const REGGAETON_CHORDS = [[57, 60, 64], [57, 60, 65], [55, 60, 64], [55, 59, 62]] as const // prettier-ignore
export const REGGAETON_MELODY = melody('reggaeton-', [
  [
    'Guitarra',
    solo(GUITAR, [
      [0, 69, 3], [2, 72, 2], [3, 76, 3], [6, 72, 2], [8, 69, 3], [10, 72, 2], [11, 77, 3], [14, 72, 2],
      [16, 67, 3], [18, 72, 2], [19, 76, 3], [22, 72, 2], [24, 67, 3], [26, 71, 2], [27, 74, 3], [30, 71, 2],
    ]),
  ],
  [
    'Piano',
    (c) =>
      REGGAETON_CHORDS.forEach((notes, i) =>
        chord(c, GRAND, notes, [[i * 8, 2], [i * 8 + 3, 2], [i * 8 + 6, 2]]),
      ),
  ],
  [
    'Marimba',
    solo(MARIMBA, [
      [0, 76, 2], [3, 76, 2], [6, 74, 2], [8, 72, 2], [11, 69, 3],
      [16, 72, 2], [19, 74, 2], [22, 76, 2], [24, 74, 2], [27, 71, 3], [30, 67, 2],
    ]),
  ],
  [
    'Flauta',
    solo(FLUTE, [
      [0, 76, 5], [6, 74, 2], [8, 72, 6], [14, 74, 2],
      [16, 76, 3], [19, 79, 3], [22, 76, 2], [24, 74, 7],
    ]),
  ],
  [
    'Campanas',
    solo(CHIMES, [
      [0, 81, 3], [3, 76, 3], [6, 72, 3], [11, 77, 3], [14, 76, 2],
      [16, 79, 3], [19, 76, 3], [22, 72, 3], [27, 74, 3], [30, 71, 2],
    ]),
  ],
]) // prettier-ignore

/** E minor: Em · G · C · D. */
export const DNB_MELODY = melody('dnb-', [
  [
    'Rhodes',
    chords(EPIANO, [
      [[55, 59, 62, 66], [[0, 6], [7, 3]]],
      [[55, 59, 62, 64], [[10, 6]]],
      [[55, 59, 60, 64], [[16, 6], [23, 3]]],
      [[54, 57, 60, 64], [[26, 6]]],
    ]),
  ],
  [
    'Piano',
    solo(GRAND, [
      [0, 71, 4], [3, 67, 3], [6, 64, 4], [10, 74, 4], [13, 71, 3],
      [16, 72, 4], [19, 67, 3], [22, 64, 4], [26, 69, 3], [29, 66, 3],
    ]),
  ],
  [
    'Arpa',
    solo(HARP, [
      ...arpeggio(0, 10, [64, 67, 71, 76], 1),
      ...arpeggio(10, 16, [67, 71, 74], 1),
      ...arpeggio(16, 26, [64, 67, 72, 76], 1),
      ...arpeggio(26, 32, [66, 69, 74], 1),
    ]),
  ],
  [
    'Vibráfono',
    solo(VIBES, [
      [0, 71, 8], [6, 74, 6], [10, 67, 6], [16, 72, 8], [22, 76, 5], [26, 74, 6],
    ]),
  ],
  [
    'Saxo',
    solo(SAX, [
      [0, 71, 6], [6, 69, 2], [8, 67, 2], [10, 71, 5],
      [16, 72, 4], [20, 71, 2], [22, 67, 4], [26, 69, 3], [29, 66, 3],
    ]),
  ],
]) // prettier-ignore

/** G minor: Gm · Bb · Eb · F. */
export const AFROBEAT_MELODY = melody('afrobeat-', [
  [
    'Guitarra',
    solo(GUITAR, [
      [0, 74, 2], [2, 70, 1], [3, 67, 2], [6, 70, 2], [8, 74, 2], [10, 77, 1], [11, 74, 2], [14, 70, 2],
      [16, 75, 2], [18, 70, 1], [19, 67, 2], [22, 72, 2], [24, 77, 2], [26, 74, 1], [27, 72, 2], [30, 69, 2],
    ]),
  ],
  [
    'Kalimba',
    solo(KALIMBA, [
      [0, 67, 3], [2, 74, 3], [3, 70, 3], [6, 74, 3], [8, 77, 3], [11, 74, 3], [14, 70, 3],
      [16, 67, 3], [18, 75, 3], [19, 70, 3], [22, 72, 3], [24, 77, 3], [27, 74, 3], [30, 69, 2],
    ]),
  ],
  [
    'Balafón',
    solo(BALAFON, [
      [0, 79, 2], [2, 74, 2], [4, 77, 2], [6, 74, 2], [7, 70, 2], [10, 74, 2], [12, 72, 2], [14, 70, 2],
      [16, 79, 2], [18, 75, 2], [20, 74, 2], [22, 72, 2], [23, 69, 2], [26, 74, 2], [28, 72, 2], [30, 69, 2],
    ]),
  ],
  [
    'Piano',
    chords(GRAND, [
      [[55, 58, 62], [[2, 2], [6, 2]]],
      [[53, 58, 62], [[10, 2], [14, 2]]],
      [[55, 58, 63], [[18, 2]]],
      [[53, 57, 60], [[22, 2]]],
      [[54, 57, 62], [[26, 2], [30, 2]]],
    ]),
  ],
  [
    'Saxo',
    solo(SAX, [
      [0, 74, 2], [2, 72, 1], [3, 70, 3], [6, 67, 2], [8, 70, 4],
      [16, 70, 2], [18, 72, 1], [19, 70, 3], [22, 69, 2], [24, 72, 2], [26, 74, 5],
    ]),
  ],
]) // prettier-ignore
