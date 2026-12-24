/*
 * Recorded material (assets/samples) and the ways the packs play it. Everything goes through
 * `play`/`line`, so swing, fills and the other derived variations re-time it like any sound.
 */
import type { Voice } from './instruments'
import { type RenderContext, line, play } from './recipes'
import { type SampleOptions, sampled } from './samples'

/** Recorded notes of one instrument, as [sample name, its MIDI note (may be fractional)]. */
export type Bank = readonly (readonly [name: string, midi: number])[]

export const PIANO: Bank = [
  ['boom-bap/piano-ds3', 51],
  ['boom-bap/piano-f3', 53],
  ['boom-bap/piano-a3', 57],
  ['boom-bap/piano-cs4', 61],
  ['boom-bap/piano-ds4', 63],
]
export const VIBES: Bank = [
  ['boom-bap/vibes-g4', 67],
  ['boom-bap/vibes-b4', 71],
  ['boom-bap/vibes-d5', 74],
]
/** A sung "ooh". */
const OOH: Bank = [
  ['boom-bap/ooh-bb3', 58],
  ['boom-bap/ooh-c4', 60],
  ['boom-bap/ooh-d4', 62],
  ['boom-bap/ooh-e4', 64],
  ['boom-bap/ooh-f4', 65],
  ['boom-bap/ooh-g4', 67],
  ['boom-bap/ooh-a4', 69],
  ['boom-bap/ooh-c5', 72],
]
export const ANGELIC: Bank = [
  ['dnb/angelic-b3', 59],
  ['dnb/angelic-d4', 62],
  ['dnb/angelic-fs4', 66],
  ['dnb/angelic-a4', 69],
  ['dnb/angelic-c5', 72],
]
export const EPIANO: Bank = [
  ['instruments/epiano-gs2', 44],
  ['instruments/epiano-c3', 48],
  ['instruments/epiano-e3', 52],
  ['instruments/epiano-gs3', 56],
  ['instruments/epiano-c4', 60],
  ['instruments/epiano-e4', 64],
]
export const GRAND: Bank = [
  ['instruments/grand-gs2', 44],
  ['instruments/grand-c3', 48],
  ['instruments/grand-e3', 52],
  ['instruments/grand-gs3', 56],
  ['instruments/grand-c4', 60],
  ['instruments/grand-e4', 64],
  ['instruments/grand-gs4', 68],
]
export const HARP: Bank = [
  ['instruments/harp-c4', 60],
  ['instruments/harp-e4', 64],
  ['instruments/harp-gs4', 68],
  ['instruments/harp-c5', 72],
  ['instruments/harp-e5', 76],
  ['instruments/harp-gs5', 80.1],
]
/** Strumstick: a small three-string guitar. */
export const GUITAR: Bank = [
  ['instruments/strum-d4', 62],
  ['instruments/strum-g4', 67],
  ['instruments/strum-b4', 71],
  ['instruments/strum-d5', 74],
  ['instruments/strum-fs5', 78],
  ['instruments/strum-a5', 81],
]
/** Traditional tuning, so its real pitches fall between the piano's keys. */
export const KALIMBA: Bank = [
  ['instruments/kalimba-f4', 65.42],
  ['instruments/kalimba-as4', 70.43],
  ['instruments/kalimba-d5', 73.98],
  ['instruments/kalimba-f5', 77.36],
]
export const BALAFON: Bank = [
  ['instruments/balafon-c5', 72],
  ['instruments/balafon-f5', 77],
  ['instruments/balafon-c6', 84],
]
export const MARIMBA: Bank = [
  ['instruments/marimba-g3', 55],
  ['instruments/marimba-b3', 59],
  ['instruments/marimba-f4', 65],
  ['instruments/marimba-c5', 72],
  ['instruments/marimba-g5', 79],
]
export const CHIMES: Bank = [
  ['instruments/chimes-c5', 72],
  ['instruments/chimes-e5', 76],
  ['instruments/chimes-gs5', 80],
  ['instruments/chimes-c6', 84],
]
export const SAX: Bank = [
  ['instruments/sax-c4', 60],
  ['instruments/sax-e4', 64.09],
  ['instruments/sax-fs4', 65.9],
  ['instruments/sax-as4', 69.93],
  ['instruments/sax-d5', 74.06],
]
export const FLUTE: Bank = [
  ['instruments/flute-c5', 72],
  ['instruments/flute-e5', 76.06],
  ['instruments/flute-gs5', 80.08],
  ['instruments/flute-c6', 84.05],
]
export const ORGAN: Bank = [
  ['instruments/organ-gs3', 56],
  ['instruments/organ-c4', 60],
  ['instruments/organ-e4', 64],
  ['instruments/organ-gs4', 68],
  ['instruments/organ-c5', 72],
]

/** Plays a note from the closest recorded one, so it is never repitched more than needed. */
export const instrument =
  (bank: Bank, opts: Pick<SampleOptions, 'attack' | 'release'> = {}) =>
  (midi: number, duration: number): Voice => {
    const [name, root] = bank.reduce((best, note) =>
      Math.abs(note[1] - midi) < Math.abs(best[1] - midi) ? note : best,
    )
    return sampled(name, {
      transpose: midi - root,
      maxDuration: duration,
      release: 0.12,
      ...opts,
    })
  }

export type CutHit = readonly [step: number, name: string, velocity?: number]

/** Plays recorded notes by name, letting each one ring: [step, name, velocity]. */
export const cuts = (c: RenderContext, prefix: string, hits: readonly CutHit[]) => {
  for (const [step, name, velocity = 1] of hits) {
    play(c, sampled(`${prefix}-${name}`), [[step, velocity]])
  }
}

/** Like `cuts`, but one singer: each cut stops where the next one starts. */
export const phrase = (c: RenderContext, prefix: string, hits: readonly CutHit[]) => {
  hits.forEach(([step, name, velocity = 1], i) => {
    const next = hits[i + 1]?.[0] ?? Infinity
    const voice = sampled(`${prefix}-${name}`, {
      maxDuration: (next - step) * c.step + 0.03,
      release: 0.04,
    })
    play(c, voice, [[step, velocity]])
  })
}

/** A choir chord: the same sung "ooh" on each note, held for `length` steps. */
export const choir = (
  c: RenderContext,
  step: number,
  length: number,
  notes: readonly number[],
  attack = 0.07,
) => {
  const ooh = instrument(OOH, { attack, release: Math.min(0.15, (length * c.step) / 3) })
  for (const midi of notes) play(c, ooh(midi, length * c.step), [step], 0.5)
}

/** The same chord on several [step, length] hits. */
export const chord = (
  c: RenderContext,
  bank: Bank,
  notes: readonly number[],
  hits: readonly (readonly [step: number, length: number])[],
) => {
  for (const [step, length] of hits) {
    line(
      c,
      instrument(bank),
      notes.map((midi) => [step, midi, length] as const),
    )
  }
}
