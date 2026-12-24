/*
 * Genre sound palettes: each genre swaps the generic placeholder instruments for its own
 * signature timbres (and, through finish.ts, its own mix color). Ids stay the same, so saved
 * mixes, share links and bases keep working; only the sound and the label change.
 */
import { ANGELIC, PIANO, VIBES, choir, cuts, instrument, phrase } from './sampleBanks'
import { clap, hat, kick, reverseCymbal, riser, scratch, subDrop } from './instruments'
import {
  type CharacterRecipe,
  type Hit,
  line,
  overrideSounds,
  play,
  range,
  twoBars,
} from './recipes'
import {
  airhorn,
  bigClap,
  breakSnare,
  dembowSnare,
  dustyKick,
  logDrum,
  shekere,
  talkingDrum,
  whistle,
  eight08,
  filterSweep,
  guiro,
  kick909,
  metalHat,
  rewind,
  siren,
  tapeStop,
} from './voices'

const roll = (start: number, count: number, every: number): Hit[] =>
  Array.from({ length: count }, (_, i) => [start + i * every, 0.45 + (0.5 * i) / count] as const)

/* ---------------------------------------------------------------- Trap (C minor, 140) */
const C2 = 36
const Eb2 = 39
const F2 = 41
const G2 = 43
const Ab1 = 32
const Bb1 = 34

export function trapPalette(recipes: CharacterRecipe[]): CharacterRecipe[] {
  return overrideSounds(recipes, {
    // Metallic 808 hats instead of plain noise.
    'trap-hihat-1': {
      label: 'Rápido',
      render: (c) =>
        play(
          c,
          metalHat(),
          range(0, 32).map((s) => [s, s % 2 === 0 ? 0.9 : 0.5]),
        ),
    },
    'trap-hihat-2': {
      label: 'Tresillos',
      render: (c) =>
        play(
          c,
          metalHat(),
          range(0, 32, 2 / 3).map((s, i) => [s, i % 3 === 0 ? 0.95 : 0.5]),
        ),
    },
    'trap-hihat-3': {
      label: 'Rodada',
      render: (c) =>
        play(c, metalHat({ tau: 0.018 }), [
          ...range(0, 12).map((s): Hit => [s, s % 2 === 0 ? 0.9 : 0.55]),
          ...roll(12, 8, 0.5),
          ...range(16, 28).map((s): Hit => [s, s % 2 === 0 ? 0.9 : 0.55]),
          ...roll(28, 8, 0.5),
        ]),
    },
    'trap-hihat-4': {
      label: 'Abierto',
      render: (c) => {
        play(
          c,
          metalHat(),
          range(0, 32, 2).filter((s) => s % 8 !== 6),
        )
        play(c, metalHat({ open: true }), [6, 14, 22, 30], 0.7)
      },
    },
    // Real gliding 808s.
    'trap-bass-1': {
      label: '808',
      render: (c) =>
        line(c, eight08, [
          [0, C2, 11],
          [11, C2, 5],
          [16, Ab1, 11],
          [27, Bb1, 5],
        ]),
    },
    'trap-bass-2': {
      label: '808 Deslizado',
      render: (c) =>
        line(c, (m, d) => eight08(m, d, { glideFrom: m === G2 ? C2 : m === Eb2 ? G2 : Eb2 }), [
          [0, C2, 11],
          [11, G2, 5],
          [16, Eb2, 11],
          [27, C2, 5],
        ]),
    },
    'trap-bass-4': {
      label: '808 Pulso',
      render: (c) =>
        line(c, (m, d) => eight08(m, d, { drive: 3 }), [
          [0, C2, 3],
          [3, C2, 3],
          [6, Eb2, 2],
          [11, C2, 3],
          [16, F2, 3],
          [19, F2, 3],
          [22, Eb2, 2],
          [27, G2, 3],
        ]),
    },
    'trap-voice-1': {
      label: 'Ad-lib',
      render: (c) =>
        cuts(c, 'trap/lead', [
          [6, '3'],
          [7, '1'],
          [14, '5-low', 0.8],
          [22, '3'],
          [23, '2'],
          [26, '1'],
          [30, '7', 0.8],
        ]),
    },
    'trap-voice-2': {
      label: 'Coro',
      render: (c) => {
        choir(c, 0, 15, [60, 63, 67, 70])
        choir(c, 16, 10, [60, 63, 68])
        choir(c, 27, 4, [58, 62, 65])
      },
    },
    'trap-voice-3': {
      label: 'Eco',
      render: (c) =>
        // Each call comes back a dotted 8th later, quieter, like a delay throw.
        cuts(c, 'trap/lead', [
          ...[0, 3, 6, 9].map((s, i) => [s, '3-long', 0.55 ** i] as const),
          ...[16, 19, 22, 25].map((s, i) => [s, '1-long', 0.55 ** i] as const),
        ]),
    },
    'trap-voice-4': {
      label: 'Frase soul',
      render: (c) =>
        phrase(c, 'trap/soul', [
          [0, '1'],
          [3, '2'],
          [6, '3'],
          [16, '4'],
          [19, '5'],
          [27, '6'],
        ]),
    },
    'trap-voice-5': {
      label: 'Hook',
      render: (c) =>
        cuts(c, 'trap/chop', [
          [0, '5'],
          [3, '4'],
          [6, '3'],
          [8, '1-long'],
          [14, '7', 0.85],
          [16, '3'],
          [19, '4'],
          [22, '5'],
          [24, '3'],
          [27, '2', 0.9],
          [30, '7', 0.85],
        ]),
    },
    'trap-fx-2': {
      label: 'Tape stop',
      render: (c) => play(c, tapeStop([60, 63, 67], 8 * c.step), [24]),
    },
    'trap-fx-3': {
      label: 'Sirena',
      render: (c) => play(c, siren(8 * c.step, 1.5), [0, [16, 0.6]], 0.7),
    },
    'trap-fx-4': { label: 'Rewind', render: (c) => play(c, rewind(6 * c.step), [26]) },
  })
}

/* ------------------------------------------------------------- House (F minor, 124) */
export function housePalette(recipes: CharacterRecipe[]): CharacterRecipe[] {
  return overrideSounds(recipes, {
    'house-kick-1': { label: 'Four', render: (c) => play(c, kick909(), range(0, 32, 4)) },
    'house-kick-2': {
      label: 'Profundo',
      render: (c) => play(c, kick909({ tail: 0.38 }), range(0, 32, 4)),
    },
    'house-kick-3': {
      label: 'Golpe',
      render: (c) => play(c, kick909({ tail: 0.13 }), range(0, 32, 4)),
    },
    'house-kick-4': {
      label: 'Saltado',
      render: (c) => play(c, kick909(), [...range(0, 32, 4), [14, 0.6], [30, 0.6]]),
    },
    'house-snare-1': { label: 'Clap', render: (c) => play(c, bigClap(), twoBars([4, 12])) },
    'house-snare-3': {
      label: 'Doble',
      render: (c) => play(c, bigClap(), [4, 12, 20, [27, 0.5], 28]),
    },
    'house-snare-5': {
      label: 'Capas',
      render: (c) => {
        play(c, bigClap(), twoBars([4, 12]))
        play(c, clap(), twoBars([4, 12]), 0.5)
      },
    },
    'house-hihat-1': {
      label: 'Abierto',
      render: (c) => play(c, metalHat({ open: true, tau: 0.12 }), range(2, 32, 4)),
    },
    'house-voice-1': {
      label: 'Hook',
      render: (c) =>
        cuts(c, 'house/lead', [
          [0, '1'],
          [3, '1', 0.85],
          [6, '3'],
          [10, '2'],
          [13, '1', 0.85],
          [16, '3'],
          [19, '3', 0.85],
          [22, '1'],
          [26, '7'],
          [29, '5-low', 0.9],
        ]),
    },
    'house-voice-2': {
      label: 'Diva',
      render: (c) =>
        phrase(c, 'house/line', [
          [0, '1'],
          [7, '2'],
          [15, '3'],
          [19, '4'],
          [22, '5'],
          [25, '6'],
          [28, '7'],
        ]),
    },
    'house-voice-3': {
      label: 'Pad',
      render: (c) => {
        choir(c, 0, 8, [60, 65, 68])
        choir(c, 8, 8, [61, 65, 68])
        choir(c, 16, 8, [60, 63, 68])
        choir(c, 24, 8, [58, 63, 67])
      },
    },
    'house-voice-4': {
      label: 'Grito',
      render: (c) =>
        cuts(c, 'house/shot', [
          [0, 'c'],
          [14, 'riff'],
          [22, 'riff', 0.6],
        ]),
    },
    'house-voice-5': {
      label: 'Coro',
      render: (c) => {
        const chords = [
          [65, 68, 72],
          [65, 68, 73],
          [63, 68, 72],
          [63, 67, 70],
        ]
        chords.forEach((notes, i) => {
          for (const [step, length] of [
            [0, 2],
            [3, 2],
            [6, 2],
          ] as const) {
            choir(c, i * 8 + step, length, notes, 0.02)
          }
        })
      },
    },
    'house-fx-1': {
      label: 'Filtro',
      render: (c) => play(c, filterSweep([53, 56, 60], 2 * c.stepsPerBar * c.step), [0], 0.8),
    },
    'house-fx-3': {
      label: 'Cierre',
      render: (c) => play(c, filterSweep([65, 68, 72], 4 * c.step, false), [12, 28]),
    },
    'house-fx-5': {
      label: 'Redoble',
      render: (c) =>
        play(
          c,
          bigClap(),
          range(16, 32).map((s) => [s, 0.25 + (0.75 * (s - 16)) / 16]),
        ),
    },
  })
}

/* --------------------------------------------------------- Reggaetón (A minor, 95) */
const DEMBOW = [3, 6, 11, 14] as const

export function reggaetonPalette(recipes: CharacterRecipe[]): CharacterRecipe[] {
  return overrideSounds(recipes, {
    'reggaeton-snare-1': {
      label: 'Dembow',
      render: (c) => play(c, dembowSnare(), twoBars(DEMBOW)),
    },
    'reggaeton-snare-5': {
      label: 'Doble',
      render: (c) => {
        play(c, dembowSnare(), twoBars(DEMBOW))
        play(c, clap(), twoBars([6, 14]), 0.6)
      },
    },
    'reggaeton-hihat-4': {
      label: 'Güiro',
      render: (c) => play(c, guiro(2 * c.step), twoBars([0, 2, 4, 6, 8, 10, 12, 14])),
    },
    'reggaeton-hihat-5': {
      label: 'Cencerro',
      render: (c) =>
        play(
          c,
          hat({ tau: 0.02 }),
          range(0, 32).filter((s) => s % 4 !== 1),
        ),
    },
    'reggaeton-voice-1': {
      label: 'Coro',
      render: (c) => {
        const chords = [
          [60, 64, 69],
          [60, 65, 69],
          [60, 64, 67],
          [59, 62, 67],
        ]
        chords.forEach((notes, i) => {
          choir(c, i * 8, 3, notes, 0.03)
          choir(c, i * 8 + 3, 4, notes, 0.03)
        })
      },
    },
    'reggaeton-voice-2': {
      label: 'Ad-lib',
      render: (c) =>
        cuts(c, 'reggaeton/chop', [
          [6, '3'],
          [7, '1'],
          [14, '5'],
          [15, '4'],
          [22, '3'],
          [23, '1'],
          [30, '7'],
          [31, '1'],
        ]),
    },
    'reggaeton-voice-3': {
      label: 'Frase soul',
      render: (c) =>
        phrase(c, 'reggaeton/soul', [
          [0, '1'],
          [2, '2'],
          [4, '3'],
          [11, '4'],
          [13, '5'],
          [24, '6'],
          [27, '7'],
        ]),
    },
    'reggaeton-voice-4': {
      label: 'Respuesta',
      render: (c) =>
        cuts(c, 'reggaeton/lead', [
          [8, '1'],
          [11, '3'],
          [14, '2'],
          [24, '7'],
          [27, '2'],
          [30, '1'],
        ]),
    },
    'reggaeton-voice-5': {
      label: 'Melodía',
      render: (c) =>
        cuts(c, 'reggaeton/chop', [
          [0, '5'],
          [3, '4'],
          [6, '3'],
          [8, '4'],
          [11, '1-long'],
          [16, '3'],
          [19, '4'],
          [22, '5'],
          [24, '4'],
          [27, '2'],
          [30, '7', 0.85],
        ]),
    },
    'reggaeton-fx-1': { label: 'Sirena', render: (c) => play(c, siren(8 * c.step), [16], 0.7) },
    'reggaeton-fx-2': {
      label: 'Bocina',
      render: (c) => play(c, airhorn(64, 1.5 * c.step), [0, 2, 4, [6, 0.9]], 0.8),
    },
    'reggaeton-fx-3': {
      label: 'Bajón',
      render: (c) => {
        play(c, subDrop(), [0])
        play(c, kick({ ampTau: 0.3, drive: 3 }), [0], 0.5)
      },
    },
    'reggaeton-fx-4': {
      label: 'Barrido',
      render: (c) => {
        play(c, reverseCymbal(8 * c.step), [24], 0.8)
        play(c, riser(4 * c.step), [28], 0.4)
      },
    },
  })
}

/* ---------------------------------------------------------- Boom Bap (D minor, 90) */
export function boomBapPalette(recipes: CharacterRecipe[]): CharacterRecipe[] {
  return overrideSounds(recipes, {
    'kick-1': {
      label: 'Clásico',
      render: (c) => play(c, dustyKick(), [0, [7, 0.7], 10, 16, [23, 0.7], 26]),
    },
    'kick-4': {
      label: 'Pesado',
      render: (c) => play(c, dustyKick({ tail: 0.32 }), [0, 10, 16, [19, 0.8], 26]),
    },
    'snare-1': {
      label: 'Caja',
      render: (c) => play(c, breakSnare({ ring: 0.06 }), twoBars([4, 12])),
    },
    'snare-4': {
      label: 'Fantasma',
      render: (c) =>
        play(c, breakSnare({ ring: 0.05 }), twoBars([4, 12, [7, 0.25], [10, 0.2], [15, 0.3]])),
    },
    'voice-1': {
      label: 'Frase soul',
      render: (c) =>
        cuts(c, 'boom-bap/soul', [
          [0, '1'],
          [2, '2'],
          [4, '3'],
          [10, '4'],
          [12, '5'],
          [22, '6'],
          [24, '7'],
        ]),
    },
    'voice-2': {
      label: 'Coro soul',
      render: (c) => {
        choir(c, 0, 15, [62, 65, 69, 72])
        choir(c, 16, 9, [58, 62, 65, 69])
        choir(c, 26, 5, [60, 64, 67])
      },
    },
    'voice-3': {
      label: 'Respuesta',
      render: (c) =>
        cuts(c, 'boom-bap/chop', [
          [6, 'd4'],
          [8, 'f4'],
          [10, 'g4'],
          [22, 'a4'],
          [24, 'g4', 0.85],
          [27, 'f4'],
          [28, 'd4-long'],
        ]),
    },
    'voice-4': {
      label: 'Piano soul',
      render: (c) => {
        const chord = (notes: readonly number[], hits: readonly (readonly [number, number])[]) => {
          for (const [step, length] of hits) {
            line(
              c,
              instrument(PIANO),
              notes.map((midi) => [step, midi, length] as const),
            )
          }
        }
        chord(
          [50, 53, 57, 60, 64],
          [
            [0, 6],
            [7, 2],
            [10, 5],
          ],
        ) // Dm9
        chord(
          [50, 53, 57, 58],
          [
            [16, 6],
            [23, 2],
          ],
        ) // Bbmaj7, the root is left to the bass
        chord([52, 55, 60], [[26, 5]]) // C
        line(c, instrument(VIBES), [
          [12, 69, 2],
          [14, 72, 5],
          [28, 67, 2],
          [30, 65, 4],
        ])
      },
    },
    'voice-5': {
      label: 'Hook',
      render: (c) =>
        cuts(c, 'boom-bap/chop', [
          [0, 'a4'],
          [2, 'g4'],
          [5, 'f4'],
          [7, 'd4-long'],
          [11, 'c4', 0.85],
          [13, 'd4'],
          [16, 'a4'],
          [18, 'a4', 0.8],
          [20, 'g4'],
          [23, 'e4', 0.85],
          [24, 'f4'],
          [26, 'd4'],
          [28, 'a3'],
        ]),
    },
    'fx-1': {
      label: 'Scratch baby',
      render: (c) => play(c, scratch(2 * c.step), [12, 13, 14, [15, 0.7], 28, 29, 30, [31, 0.7]]),
    },
    'fx-2': { label: 'Rewind', render: (c) => play(c, rewind(6 * c.step), [26]) },
    'fx-5': {
      label: 'Tape stop',
      render: (c) => play(c, tapeStop([50, 57, 62, 65], 8 * c.step), [24]),
    },
  })
}

/* ------------------------------------------------------ Drum & Bass (E minor, 174) */
export function dnbPalette(recipes: CharacterRecipe[]): CharacterRecipe[] {
  return overrideSounds(recipes, {
    'dnb-snare-1': { label: 'Golpe', render: (c) => play(c, breakSnare(), twoBars([4, 12])) },
    'dnb-snare-2': {
      label: 'Fantasma',
      render: (c) => play(c, breakSnare(), twoBars([4, 12, [7, 0.3], [9, 0.25], [15, 0.3]])),
    },
    'dnb-snare-3': {
      label: 'Amen',
      render: (c) =>
        play(c, breakSnare({ ring: 0.08 }), [
          4,
          [7, 0.5],
          [9, 0.6],
          12,
          20,
          [23, 0.5],
          [25, 0.6],
          28,
          [30, 0.7],
          [31, 0.8],
        ]),
    },
    'dnb-hihat-3': {
      label: 'Ride',
      render: (c) => play(c, metalHat({ tau: 0.3 }), range(0, 32, 2), 0.6),
    },
    'dnb-voice-1': {
      label: 'Pad',
      render: (c) => {
        const pad = instrument(ANGELIC, { attack: 0.12, release: 0.2 })
        for (const midi of [59, 64, 67]) line(c, pad, [[0, midi, 16]])
        for (const midi of [60, 64, 67]) line(c, pad, [[16, midi, 10]])
        for (const midi of [57, 62, 66]) line(c, pad, [[26, midi, 6]])
      },
    },
    'dnb-voice-2': {
      label: 'Chops',
      render: (c) =>
        cuts(c, 'dnb/lead', [
          [0, '1'],
          [3, '1', 0.8],
          [6, '3'],
          [11, '2'],
          [16, '1'],
          [19, '7', 0.9],
          [22, '5-low'],
          [27, '7', 0.9],
          [30, '1', 0.8],
        ]),
    },
    'dnb-voice-3': {
      label: 'Etéreo',
      render: (c) =>
        line(c, instrument(ANGELIC, { attack: 0.06, release: 0.2 }), [
          [0, 71, 10],
          [10, 74, 6],
          [16, 72, 10],
          [26, 69, 6],
        ]),
    },
    'dnb-voice-4': {
      label: 'Diva',
      render: (c) =>
        phrase(c, 'dnb/line', [
          [0, '1'],
          [9, '2'],
          [18, '3'],
          [22, '4'],
          [25, '5'],
          [28, '7'],
        ]),
    },
    'dnb-voice-5': {
      label: 'Frase soul',
      render: (c) =>
        phrase(c, 'dnb/soul', [
          [0, '1'],
          [4, '2'],
          [7, '3'],
          [18, '4'],
          [22, '5'],
        ]),
    },
    'dnb-fx-2': { label: 'Rewind', render: (c) => play(c, rewind(8 * c.step), [22]) },
    'dnb-fx-5': {
      label: 'Sirena',
      render: (c) => play(c, siren(16 * c.step, 1), [0, [16, 0.6]], 0.6),
    },
  })
}

/* --------------------------------------------------------- Afrobeat (G minor, 105) */
export function afrobeatPalette(recipes: CharacterRecipe[]): CharacterRecipe[] {
  return overrideSounds(recipes, {
    'afrobeat-hihat-1': {
      label: 'Shekere',
      render: (c) =>
        play(
          c,
          shekere(),
          range(0, 32).map((s) => [s, s % 4 === 2 ? 1 : 0.45]),
        ),
    },
    'afrobeat-hihat-5': {
      label: 'Shekere abierto',
      render: (c) => {
        play(c, shekere(), range(0, 32, 2), 0.6)
        play(c, shekere(true), range(2, 32, 4))
      },
    },
    'afrobeat-bass-2': {
      label: 'Log drum',
      render: (c) =>
        line(c, (m) => logDrum(m), [
          [0, 43, 1],
          [3, 43, 1],
          [6, 46, 1],
          [10, 41, 1],
          [14, 43, 1],
          [16, 39, 1],
          [19, 39, 1],
          [22, 41, 1],
          [26, 38, 1],
          [28, 43, 1],
        ]),
    },
    'afrobeat-voice-1': {
      label: 'Hook',
      render: (c) =>
        cuts(c, 'afrobeat/chop', [
          [0, '5'],
          [3, '5', 0.85],
          [6, '4'],
          [8, '3'],
          [11, '1'],
          [14, '7', 0.85],
          [16, '3'],
          [19, '3', 0.85],
          [22, '4'],
          [24, '3'],
          [27, '1-long'],
        ]),
    },
    'afrobeat-voice-2': {
      label: 'Coro',
      render: (c) => {
        // Call and answer: the group sings short syncopated chords.
        choir(c, 0, 3, [62, 67, 70], 0.03)
        choir(c, 3, 3, [62, 67, 70], 0.03)
        choir(c, 6, 6, [60, 65, 70], 0.03)
        choir(c, 16, 3, [63, 67, 70], 0.03)
        choir(c, 19, 3, [63, 67, 70], 0.03)
        choir(c, 22, 4, [60, 65, 69], 0.03)
        choir(c, 27, 4, [62, 65, 69], 0.03)
      },
    },
    'afrobeat-voice-3': {
      label: 'Frase soul',
      render: (c) =>
        phrase(c, 'afrobeat/soul', [
          [0, '1'],
          [3, '2'],
          [6, '3'],
          [14, '4'],
          [16, '5'],
          [27, '6'],
          [30, '7'],
        ]),
    },
    'afrobeat-voice-4': {
      label: 'Ad-lib',
      render: (c) =>
        cuts(c, 'afrobeat/lead', [
          [12, '3'],
          [13, '2'],
          [14, '1'],
          [27, '7'],
          [28, '1-long'],
        ]),
    },
    'afrobeat-voice-5': {
      label: 'Llamado',
      render: (c) =>
        phrase(c, 'afrobeat/line', [
          [0, '1'],
          [6, '2'],
          [14, '3'],
          [19, '4'],
          [22, '5'],
          [26, '6'],
          [29, '7'],
        ]),
    },
    'afrobeat-fx-2': {
      label: 'Talking drum',
      render: (c) =>
        play(c, talkingDrum(170), [
          [24, 0.6],
          [26, 0.7],
          [27, 0.8],
          [28, 0.9],
          [30, 1],
        ]),
    },
    'afrobeat-fx-3': {
      label: 'Silbato',
      render: (c) => play(c, whistle(2 * c.step), [0, [2, 0.8], 16, [18, 0.8], [19, 0.8]], 0.7),
    },
  })
}
