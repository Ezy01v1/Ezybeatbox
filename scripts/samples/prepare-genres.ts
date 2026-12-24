/**
 * Prepares the CC0 recordings of the other five genres (sung cuts, tuned to each pack's key) and
 * the instruments of the melody section. The results are committed, so this only has to run
 * again to change a cut:
 *
 *   npx tsx scripts/samples/prepare-genres.ts
 *
 * Sung cuts are named after their degree in the minor scale ("lead-3" is the minor third), so
 * the same name means the same musical role in every key. Sources: assets/samples/CREDITS.md.
 */
import { decode, download, freesound, vcsl, writeCut } from './common'

/** Semitones that take each recording to the pack's key. Absent = the pack does not use it. */
const PACKS = {
  trap: { soul: 1, chop: 3, lead: -4 }, // C minor
  house: { lead: 1, line: 1, shot: 0 }, // F minor
  reggaeton: { soul: -2, chop: 0, lead: 5 }, // A minor
  dnb: { soul: 5, lead: 0, line: 0 }, // E minor
  afrobeat: { soul: -4, chop: -2, lead: 3, line: 3 }, // G minor
} satisfies Record<string, Partial<Record<'soul' | 'chop' | 'lead' | 'line' | 'shot', number>>>

type Cuts = Record<string, readonly [from: number, to: number, cents?: number]>

const SOUL: Cuts = {
  1: [0, 0.38],
  2: [0.35, 0.67],
  3: [0.64, 1.71],
  4: [1.68, 2.02],
  5: [1.99, 3.73],
  6: [3.7, 4.09],
  7: [4.06, 5.23],
}
const CHOP: Cuts = {
  5: [0.1, 0.36],
  4: [0.36, 0.74],
  3: [1.78, 2],
  2: [2.13, 2.33],
  1: [3.35, 3.66],
  '1-long': [6.25, 6.7],
  7: [10.43, 10.72],
  '5-low': [15.65, 16.08],
}
/** `cents`: how far the singer is from the note, corrected when tuning. */
const LEAD: Cuts = {
  1: [9.45, 10, -1],
  '1-long': [13, 13.8, 2],
  2: [17.23, 17.51, 0],
  '2-long': [20.6, 21.25, 11],
  3: [14.5, 14.81, -26],
  '3-long': [27.31, 27.94, -18],
  7: [22.47, 22.89, -7],
  '5-low': [6.35, 6.57, 0],
  '5-low-long': [3.25, 3.75, -24],
  '4-low': [5.61, 5.99, -16],
}
const LINE: Cuts = {
  1: [0.32, 1.12],
  2: [1.13, 2.05],
  3: [2.11, 2.56],
  4: [3.38, 3.74],
  5: [4.1, 4.45],
  6: [4.56, 5.06],
  7: [5.06, 5.55],
}

const SUNG = {
  soul: { url: freesound('815/815414_2520418'), cuts: SOUL },
  chop: { url: freesound('571/571242_8466114'), cuts: CHOP },
  lead: { url: freesound('478/478626_8466114'), cuts: LEAD },
  line: { url: freesound('645/645479_12449013'), cuts: LINE },
}

const decoded = new Map<string, Float32Array>()
/** Decodes once per amount of shift, rounded to 5 cents: closer than anyone sings. */
function tuned(path: string, semitones: number): Float32Array {
  const shift = Math.round(semitones * 20) / 20
  const key = `${path}@${shift}`
  const audio = decoded.get(key) ?? decode(path, shift)
  decoded.set(key, audio)
  return audio
}

for (const [pack, banks] of Object.entries(PACKS)) {
  for (const [bank, { url, cuts }] of Object.entries(SUNG)) {
    const shift = (banks as Record<string, number>)[bank]
    if (shift === undefined) continue
    const path = await download(`${bank}.mp3`, url)
    for (const [name, [from, to, cents = 0]] of Object.entries(cuts)) {
      writeCut(`${pack}/${bank}-${name}`, tuned(path, shift - cents / 100), from, to, 0.03)
    }
  }
}

// House: two shouts by a soul singer, tuned to land on Ab-G-Ab and on C.
const shots = await download('shots.mp3', freesound('817/817609_2520418'))
writeCut('house/shot-riff', tuned(shots, -3.55), 13.58, 14.4, 0.05)
writeCut('house/shot-c', tuned(shots, 0.6), 0.66, 2.33, 0.08)

// Drum & bass: one long note in a cathedral, spread over the range of its chords.
const angelic = await download('angelic.mp3', freesound('836/836586_2520418'))
for (const [name, semitones] of Object.entries({ b3: -7, d4: -4, fs4: 0, a4: 3, c5: 6 })) {
  writeCut(`dnb/angelic-${name}`, tuned(angelic, semitones - 0.07), 0.05, 2.9, 0.3)
}

/** Instruments: VCSL folder, file for a note, and the notes to take (our name → theirs). */
const INSTRUMENTS: Record<
  string,
  {
    path: string[]
    file: (note: string) => string
    notes: Record<string, string>
    from?: number
    length?: number
  }
> = {
  epiano: {
    path: ['Electrophones', 'TX81Z', 'FM Piano'],
    file: (n) => `FMPiano_${n}_vl2.wav`,
    notes: { gs2: 'G#2', c3: 'C3', e3: 'E3', gs3: 'G#3', c4: 'C4', e4: 'E4' },
  },
  grand: {
    path: ['Chordophones', 'Zithers', 'Grand Piano, Steinway B', 'NoSus'],
    file: (n) => `JHPiano_NoSus_Close_${n}_vl3_rr1.wav`,
    notes: { gs2: 'G#2', c3: 'C3', e3: 'E3', gs3: 'G#3', c4: 'C4', e4: 'E4', gs4: 'G#4' },
  },
  // From here on VCSL names the files one octave below the sounding pitch.
  harp: {
    path: ['Chordophones', 'Composite Chordophones', 'Folk Harp'],
    file: (n) => `EWHarp_Normal_${n}_v3_RR1.wav`,
    notes: { c4: 'C3', e4: 'E3', gs4: 'G#3', c5: 'C4', e5: 'E4', gs5: 'G#4' },
  },
  strum: {
    path: ['Chordophones', 'Composite Chordophones', 'Strumstick', 'Finger'],
    file: (n) => `Strumstick_Finger_${n}_vl2_rr1.wav`,
    notes: {
      d4: 'Str2_Main_D3',
      g4: 'Str3_Main_G3',
      b4: 'Str3_Main_B3',
      d5: 'Str3_Main_D4',
      fs5: 'Str3_Main_F#4',
      a5: 'Str3_Main_A4',
    },
  },
  kalimba: {
    path: ['Idiophones', 'Plucked Idiophones', 'Kalimba, Tanzania'],
    file: (n) => `MBira3_pluck_Main_${n}_50_100_rr2.wav`,
    notes: { f4: 'F3_k17', as4: 'A#3_k18', d5: 'D4_k19', f5: 'F4_k21' },
    from: 0.095, // silence before the pluck
    length: 1.2,
  },
  balafon: {
    path: ['Idiophones', 'Struck Idiophones', 'Balafon', 'Traditional Mallet'],
    file: (n) => `EthnicXylo_tradM_${n}_vl2_rr1_Mid.wav`,
    notes: { c5: 'C4', f5: 'F4', c6: 'C5' },
    length: 0.7,
  },
  marimba: {
    path: ['Idiophones', 'Struck Idiophones', 'Marimba'],
    file: (n) => `Marimba_hit_Outrigger_${n}_med_01.wav`,
    notes: { g3: 'G2', b3: 'B2', f4: 'F3', c5: 'C4', g5: 'G4' },
    length: 1.2,
  },
  chimes: {
    path: ['Idiophones', 'Struck Idiophones', 'Hand Chimes'],
    file: (n) => `sus_${n}_r01_main.wav`,
    notes: { c5: 'C4', e5: 'E4', gs5: 'G#4', c6: 'C5' },
  },
  sax: {
    path: ['Aerophones', 'Reed Aerophones', 'Tenor Saxophone', 'Vibrato'],
    file: (n) => `BrettTenor_Vib_Main_${n}.wav`,
    notes: { c4: 'C3_var1', e4: 'E3_var3', fs4: 'F#3_var2', as4: 'A#3_var3', d5: 'D4_var1' },
    from: 0.03, // breath before the note speaks
  },
  flute: {
    path: ['Aerophones', 'Edge-blown Aerophones', 'Baroque Alto Recorder', 'SusVib'],
    file: (n) => `AltRecorder_SusVib_${n}_rr1_Main.wav`,
    notes: { c5: 'C4', e5: 'E4', gs5: 'G#4', c6: 'C5' },
  },
  organ: {
    path: ['Aerophones', 'Edge-blown Aerophones', 'Renaissance Organ', "8'"],
    file: (n) => `RenOrgan_8foot_Room_${n}_rr1.wav`,
    notes: { gs3: 'G#2', c4: 'C3', e4: 'E3', gs4: 'G#3', c5: 'C4' },
    length: 1.2,
  },
}

for (const [instrument, { path, file, notes, from = 0, length = 1.8 }] of Object.entries(
  INSTRUMENTS,
)) {
  const paths = await Promise.all(
    Object.entries(notes).map(
      async ([note, original]) =>
        [
          `${instrument}-${note}`,
          await download(`${instrument}-${note}.wav`, vcsl(...path, file(original))),
        ] as const,
    ),
  )
  for (const [name, source] of paths) {
    writeCut(`instruments/${name}`, decode(source), from, from + length, length * 0.2)
  }
}
