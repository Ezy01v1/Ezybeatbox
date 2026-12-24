/**
 * Shared steps of the scripts that turn CC0 recordings into the notes the packs play.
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
const samplesDir = join(root, 'assets', 'samples')
const SAMPLE_RATE = 44_100
const PEAK = 0.8

export const freesound = (path: string) => `https://cdn.freesound.org/previews/${path}-hq.mp3`
export const vcsl = (...path: string[]) =>
  `https://raw.githubusercontent.com/sgossner/VCSL/master/${path.map(encodeURIComponent).join('/')}`

export async function download(name: string, url: string): Promise<string> {
  const path = join(downloads, name)
  if (existsSync(path)) return path
  mkdirSync(downloads, { recursive: true })
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${response.status} downloading ${url}`)
  writeFileSync(path, new Uint8Array(await response.arrayBuffer()))
  return path
}

/** Decodes to mono, shifting the pitch while keeping length and vocal character. */
export function decode(path: string, semitones = 0): Float32Array {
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

/**
 * Writes one note to `assets/samples/<name>.wav`: cut in seconds, short fades, peak normalized.
 */
export function writeCut(
  name: string,
  source: Float32Array,
  from: number,
  to: number,
  fadeOut = 0.02,
) {
  const cut = source.slice(Math.round(from * SAMPLE_RATE), Math.round(to * SAMPLE_RATE))
  const gain = PEAK / peakOf(cut)
  const attack = 0.004 * SAMPLE_RATE
  const release = fadeOut * SAMPLE_RATE
  const faded = cut.map(
    (v, i) => v * gain * Math.min(1, i / attack) * Math.min(1, (cut.length - i) / release),
  )
  const path = join(samplesDir, `${name}.wav`)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, encodeWav(faded, SAMPLE_RATE))
}
