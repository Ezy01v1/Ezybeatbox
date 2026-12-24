/**
 * Downloads the CC0 recordings used by the Boom Bap voices, then tunes them to D minor, cuts
 * them into notes and writes them to assets/samples/boom-bap. The results are committed, so
 * this only has to run again to change a cut:
 *
 *   npx tsx scripts/samples/prepare-boom-bap.ts
 *
 * Sources and licenses: assets/samples/CREDITS.md.
 */
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ffmpegStatic from 'ffmpeg-static'
import { peakOf } from '../placeholders/dsp'
import { encodeWav } from '../placeholders/wav'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const downloads = join(root, '.tmp', 'samples')
const outDir = join(root, 'assets', 'samples', 'boom-bap')
const SAMPLE_RATE = 44_100
const PEAK = 0.8

const freesound = (path: string) => `https://cdn.freesound.org/previews/${path}-hq.mp3`
const vcsl = (...path: string[]) =>
  `https://raw.githubusercontent.com/sgossner/VCSL/master/${path.map(encodeURIComponent).join('/')}`

async function download(name: string, url: string): Promise<string> {
  const path = join(downloads, name)
  if (existsSync(path)) return path
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${response.status} downloading ${url}`)
  writeFileSync(path, new Uint8Array(await response.arrayBuffer()))
  return path
}

/** Decodes to mono, shifting the pitch while keeping length and vocal character. */
function decode(path: string, semitones = 0): Float32Array {
  const filters = ['highpass=f=80']
  if (semitones) {
    filters.push(`rubberband=pitch=${2 ** (semitones / 12)}:formant=preserved:pitchq=quality`)
  }
  const args = ['-v', 'error', '-i', path, '-af', filters.join(',')]
  const result = spawnSync(
    ffmpegStatic ?? 'ffmpeg',
    [...args, '-ac', '1', '-ar', `${SAMPLE_RATE}`, '-f', 'f32le', '-'],
    { maxBuffer: 1 << 28 },
  )
  if (result.status !== 0) throw new Error(`ffmpeg failed for ${path}:\n${result.stderr}`)
  return new Float32Array(new Uint8Array(result.stdout).buffer)
}

/** Writes one note: cut in seconds, short fades, peak normalized. */
function writeCut(name: string, source: Float32Array, from: number, to: number, fadeOut = 0.02) {
  const cut = source.slice(Math.round(from * SAMPLE_RATE), Math.round(to * SAMPLE_RATE))
  const gain = PEAK / peakOf(cut)
  const attack = 0.004 * SAMPLE_RATE
  const release = fadeOut * SAMPLE_RATE
  const faded = cut.map(
    (v, i) => v * gain * Math.min(1, i / attack) * Math.min(1, (cut.length - i) / release),
  )
  writeFileSync(join(outDir, `${name}.wav`), encodeWav(faded, SAMPLE_RATE))
}

mkdirSync(downloads, { recursive: true })
mkdirSync(outDir, { recursive: true })

// Soul phrase in B minor, up 3 semitones to D minor, split where the singer changes syllable.
const soul = decode(await download('soul.mp3', freesound('815/815414_2520418')), 3)
const soulCuts = [0, 0.35, 0.64, 1.68, 1.99, 3.7, 4.06, 5.2]
soulCuts.slice(0, -1).forEach((from, i) => {
  writeCut(`soul-${i + 1}`, soul, from, (soulCuts[i + 1] ?? from) + 0.03, 0.03)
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
for (const [note, [from, to]] of Object.entries(chopCuts)) writeCut(`chop-${note}`, chops, from, to)

// One sustained "ooh" on F4, shifted to every note of the choir's chords.
const oohPath = await download('ooh.mp3', freesound('679/679210_13632374'))
const choir = { bb3: -7, c4: -5, d4: -3, e4: -1, f4: 0, g4: 2, a4: 4, c5: 7 }
for (const [note, semitones] of Object.entries(choir)) {
  writeCut(`ooh-${note}`, decode(oohPath, semitones), 0.1, 3, 0.15)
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
      name,
      decode(await download(`${name}.wav`, vcsl(...path, file(original)))),
      0,
      2.2,
      0.4,
    )
  }
}
