import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Voice } from './instruments'
import { decodeWav } from './wav'

const samplesDir = resolve(dirname(fileURLToPath(import.meta.url)), '../../assets/samples')
const cache = new Map<string, ReturnType<typeof decodeWav>>()

/** Loads a prepared recording from assets/samples (origin and license: CREDITS.md there). */
function loadSample(name: string) {
  let sample = cache.get(name)
  if (!sample) {
    sample = decodeWav(readFileSync(join(samplesDir, `${name}.wav`)))
    cache.set(name, sample)
  }
  return sample
}

export interface SampleOptions {
  /** Semitones to repitch by, like an old sampler (this also changes the speed). */
  transpose?: number
  /** Longest time it may ring, in seconds. */
  maxDuration?: number
  /** Fade-in, in seconds, for soft entrances. */
  attack?: number
  /** Fade-out at the end, in seconds. */
  release?: number
}

/** Plays a recording as an instrument, so patterns and variations work as with any voice. */
export function sampled(name: string, opts: SampleOptions = {}): Voice {
  const { samples, sampleRate } = loadSample(name)
  const { transpose = 0, maxDuration = Infinity, attack = 0, release = 0.02 } = opts
  const rate = 2 ** (transpose / 12)
  const duration = Math.min(maxDuration, samples.length / sampleRate / rate)
  return {
    duration,
    create: () => (t) => {
      const position = t * sampleRate * rate
      const i = Math.floor(position)
      const a = samples[i] ?? 0
      const b = samples[i + 1] ?? 0
      const fadeIn = t < attack ? t / attack : 1
      const fadeOut = Math.max(0, Math.min(1, (duration - t) / release))
      return (a + (b - a) * (position - i)) * fadeIn * fadeOut
    },
  }
}
