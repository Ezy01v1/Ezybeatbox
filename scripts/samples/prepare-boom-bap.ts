/**
 * Downloads the CC0 recordings used by the Boom Bap voices, then tunes them to D minor, cuts
 * them into notes and writes them to assets/samples/boom-bap. The results are committed, so
 * this only has to run again to change a cut:
 *
 *   npx tsx scripts/samples/prepare-boom-bap.ts
 *
 * Sources and licenses: assets/samples/CREDITS.md.
 */
import { decode, download, freesound, vcsl, writeCut } from './common'

// Soul phrase in B minor, up 3 semitones to D minor, split where the singer changes syllable.
const soul = decode(await download('soul.mp3', freesound('815/815414_2520418')), 3)
const soulCuts = [0, 0.35, 0.64, 1.68, 1.99, 3.7, 4.06, 5.2]
soulCuts.slice(0, -1).forEach((from, i) => {
  writeCut(`boom-bap/soul-${i + 1}`, soul, from, (soulCuts[i + 1] ?? from) + 0.03, 0.03)
})

// Dry sung chops in A minor, up 5 semitones to D minor. Names are the resulting notes.
const chops = decode(await download('chops.mp3', freesound('571/571242_8466114')), 5)
const chopCuts = {
  a4: [0.1, 0.36],
  g4: [0.36, 0.74],
  f4: [1.78, 2],
  e4: [2.13, 2.33],
  d4: [3.35, 3.66],
  'd4-long': [6.25, 6.7],
  c4: [10.43, 10.72],
  a3: [15.65, 16.08],
} as const
for (const [note, [from, to]] of Object.entries(chopCuts))
  writeCut(`boom-bap/chop-${note}`, chops, from, to)

// One sustained "ooh" on F4, shifted to every note of the choir's chords.
const oohPath = await download('ooh.mp3', freesound('679/679210_13632374'))
const choir = { bb3: -7, c4: -5, d4: -3, e4: -1, f4: 0, g4: 2, a4: 4, c5: 7 }
for (const [note, semitones] of Object.entries(choir)) {
  writeCut(`boom-bap/ooh-${note}`, decode(oohPath, semitones), 0.1, 3, 0.15)
}

// VCSL names its files one octave below the sounding pitch; ours use the sounding one.
const instruments = {
  piano: {
    path: ['Chordophones', 'Zithers', 'Upright Piano, Knight', 'Sustains'],
    file: (note: string) => `Player_vl2_rr1_${note}.wav`,
    notes: { ds3: 'D#2', f3: 'F2', a3: 'A2', cs4: 'C#3', ds4: 'D#3' },
  },
  vibes: {
    path: ['Idiophones', 'Struck Idiophones', 'Vibraphone', 'Soft Mallets'],
    file: (note: string) => `Vibes_soft_${note}_v2_rr1_Main.wav`,
    notes: { g4: 'G3', b4: 'B3', d5: 'D4' },
  },
}
for (const [instrument, { path, file, notes }] of Object.entries(instruments)) {
  for (const [note, original] of Object.entries(notes)) {
    const name = `${instrument}-${note}`
    writeCut(
      `boom-bap/${name}`,
      decode(await download(`${name}.wav`, vcsl(...path, file(original)))),
      0,
      2.2,
      0.4,
    )
  }
}
