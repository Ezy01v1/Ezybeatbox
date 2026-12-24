import {
  afrobeatPalette,
  boomBapPalette,
  dnbPalette,
  housePalette,
  reggaetonPalette,
  trapPalette,
} from './palettes'
import {
  type Finish,
  afrobeatFinish,
  boomBapFinish,
  dnbFinish,
  houseFinish,
  reggaetonFinish,
  trapFinish,
} from './finish'
import type { PackBase, PackManifest } from '../../src/core/packs/schema'
import { BOOM_BAP_RECIPES, type CharacterRecipe, withFills, withVariations } from './recipes'
import { AFROBEAT_RECIPES } from './afrobeatRecipes'
import { DNB_RECIPES } from './dnbRecipes'
import { HOUSE_RECIPES } from './houseRecipes'
import { REGGAETON_RECIPES } from './reggaetonRecipes'
import { TRAP_RECIPES } from './trapRecipes'
import {
  AFROBEAT_MELODY,
  BOOM_BAP_MELODY,
  DNB_MELODY,
  HOUSE_MELODY,
  REGGAETON_MELODY,
  TRAP_MELODY,
} from './melodies'
import { MELODY_NAMES, castFor } from './names'

const ROLES = ['kick', 'snare', 'hihat', 'bass', 'voice', 'fx', 'melody'] as const

/**
 * A pack base from one sound number per role (kick, snare, hihat, bass, voice, fx, melody), 0 = silent.
 * Sound ids follow the recipes: `<prefix><role>-<n>`.
 */
function base(
  prefix: string,
  id: string,
  name: string,
  picks: readonly [number, number, number, number, number, number, number],
): PackBase {
  const sounds: Record<string, string> = {}
  picks.forEach((n, i) => {
    if (n > 0) sounds[ROLES[i] as string] = `${prefix}${ROLES[i]}-${n}`
  })
  return { id, name, sounds }
}

export interface PlaceholderPack {
  /** Everything in the manifest except the characters, which come from the recipes. */
  meta: Omit<PackManifest, 'characters'>
  recipes: CharacterRecipe[]
  /** Mix color applied to every loop of the pack (finish.ts). */
  finish?: Finish
  /** Stage name of each character, in recipe order (names.ts). */
  names: readonly string[]
}

/** Themes: docs/DESIGN_BRIEF.md, section 0. */
const PACKS: Omit<PlaceholderPack, 'names'>[] = [
  {
    meta: {
      id: 'boom-bap-01',
      name: 'Boom Bap',
      version: 1,
      bpm: 90,
      timeSignature: [4, 4],
      loopBars: 2,
      description: 'Groove cálido, bombos marcados y mucho flow.',
      cover: 'cover.jpg',
      theme: {
        id: 'hip-hop',
        stage: {
          background: '#e8a588',
          panel: '#f3e6d3',
          outline: '#2a3550',
          ink: '#2a3550',
          glow: '#fbf1e4',
          pattern: 'vinyl',
        },
        // Streetwear outfit colors (docs/design/characters-v1); the Rive scenes use them too.
        roles: {
          kick: '#e8702a',
          snare: '#c2307e',
          hihat: '#f0b93a',
          bass: '#7a5bc4',
          voice: '#36b066',
          fx: '#27b6d3',
          melody: '#3f63d6',
        },
      },
      bases: [
        base('', 'clasica', 'Clásica', [1, 1, 1, 1, 0, 0, 0]),
        base('', 'con-flow', 'Con flow', [3, 4, 4, 2, 3, 3, 1]),
        base('', 'pesada', 'Pesada', [4, 1, 2, 3, 4, 4, 0]),
      ],
    },
    recipes: withFills(
      withVariations([...boomBapPalette(BOOM_BAP_RECIPES), BOOM_BAP_MELODY], '', {
        fx: { half: 3 },
      }),
      '',
    ),
    finish: boomBapFinish,
  },
  {
    meta: {
      id: 'trap-01',
      name: 'Trap',
      version: 1,
      bpm: 140,
      timeSignature: [4, 4],
      loopBars: 2,
      description: 'Bajos profundos, hi-hats rápidos y tu propio estilo.',
      cover: 'cover.jpg',
      theme: {
        id: 'trap',
        stage: {
          background: '#2b303a',
          panel: '#1c1f24',
          outline: '#3d4350',
          ink: '#ffffff',
          glow: '#a8f04a',
          pattern: 'none',
        },
        roles: {
          kick: '#7a2e63',
          snare: '#b49be0',
          hihat: '#a8f04a',
          bass: '#5b3fa8',
          voice: '#cfd6e0',
          fx: '#ff5fa2',
          melody: '#ffb03a',
        },
      },
      bases: [
        base('trap-', 'clasica', 'Clásica', [1, 1, 1, 1, 0, 0, 0]),
        base('trap-', 'rodada', 'Rodada', [3, 5, 3, 2, 1, 2, 1]),
        base('trap-', 'oscura', 'Oscura', [4, 4, 2, 3, 4, 1, 0]),
      ],
    },
    recipes: withFills(
      withVariations([...trapPalette(TRAP_RECIPES), TRAP_MELODY], 'trap-', {
        bass: { half: 4 },
        fx: { half: 3, swing: 4 },
      }),
      'trap-',
    ),
    finish: trapFinish,
  },
  {
    meta: {
      id: 'reggaeton-01',
      name: 'Reggaetón',
      version: 1,
      bpm: 95,
      timeSignature: [4, 4],
      loopBars: 2,
      cover: 'cover.jpg',
      description: 'Dembow, perreo y calor de la calle.',
      theme: {
        id: 'reggaeton',
        stage: {
          background: '#ffcf4a',
          panel: '#fff4d6',
          outline: '#3a1d4a',
          ink: '#3a1d4a',
          glow: '#fff8e6',
          pattern: 'sun',
        },
        roles: {
          kick: '#e8432a',
          snare: '#c2307e',
          hihat: '#1f9e8f',
          bass: '#6a2fb0',
          voice: '#f07a1a',
          fx: '#2a7de1',
          melody: '#3fae3a',
        },
      },
      bases: [
        base('reggaeton-', 'dembow', 'Dembow', [1, 1, 1, 1, 0, 0, 0]),
        base('reggaeton-', 'perreo', 'Perreo', [2, 5, 3, 2, 3, 3, 1]),
        base('reggaeton-', 'romantico', 'Romántico', [3, 3, 4, 5, 5, 0, 0]),
      ],
    },
    recipes: withFills(
      withVariations([...reggaetonPalette(REGGAETON_RECIPES), REGGAETON_MELODY], 'reggaeton-', {
        voice: { swing: 5 },
        fx: { swing: 2 },
      }),
      'reggaeton-',
      // The siren holds through the loop: fill on the timbales and stop on the drop instead.
      { fx: { fill: 5, stop: 3 } },
    ),
    finish: reggaetonFinish,
  },
  {
    meta: {
      id: 'house-01',
      name: 'House',
      version: 1,
      bpm: 124,
      timeSignature: [4, 4],
      loopBars: 2,
      cover: 'cover.jpg',
      description: 'Cuatro en el piso, pianos y mucha pista.',
      theme: {
        id: 'house',
        stage: {
          background: '#1d2a5c',
          panel: '#14193a',
          outline: '#3b4c8f',
          ink: '#ffffff',
          glow: '#5ce1ff',
          pattern: 'lights',
        },
        roles: {
          kick: '#ff4fa3',
          snare: '#ffd23f',
          hihat: '#5ce1ff',
          bass: '#8b6bff',
          voice: '#ff9a3c',
          fx: '#6bffb0',
          melody: '#c8f25a',
        },
      },
      bases: [
        base('house-', 'clasico', 'Clásico', [1, 1, 1, 1, 1, 0, 0]),
        base('house-', 'deep', 'Deep', [2, 4, 4, 4, 3, 0, 1]),
        base('house-', 'pista', 'Pista', [3, 5, 5, 2, 5, 1, 0]),
      ],
    },
    recipes: withFills(
      withVariations([...housePalette(HOUSE_RECIPES), HOUSE_MELODY], 'house-', {
        fx: { swing: 5 },
      }),
      'house-',
      { fx: { stop: 5 } },
    ),
    finish: houseFinish,
  },
  {
    meta: {
      id: 'dnb-01',
      name: 'Drum & Bass',
      version: 1,
      bpm: 174,
      timeSignature: [4, 4],
      loopBars: 2,
      cover: 'cover.jpg',
      description: 'Breaks a toda velocidad y bajos que rugen.',
      theme: {
        id: 'dnb',
        stage: {
          background: '#101a17',
          panel: '#0a100e',
          outline: '#2b3f37',
          ink: '#e9fff4',
          glow: '#38ff9c',
          pattern: 'speed',
        },
        roles: {
          kick: '#38ff9c',
          snare: '#ff3d5a',
          hihat: '#d6f75a',
          bass: '#4a7dff',
          voice: '#c79bff',
          fx: '#ff9f1c',
          melody: '#5ce1ff',
        },
      },
      bases: [
        base('dnb-', 'liquid', 'Liquid', [1, 2, 1, 2, 1, 0, 0]),
        base('dnb-', 'jungla', 'Jungla', [3, 3, 2, 1, 2, 2, 1]),
        base('dnb-', 'medio-tiempo', 'Medio tiempo', [5, 5, 3, 4, 4, 3, 0]),
      ],
    },
    recipes: withFills(
      withVariations([...dnbPalette(DNB_RECIPES), DNB_MELODY], 'dnb-', {
        voice: { swing: 2 },
        fx: { half: 4 },
      }),
      'dnb-',
      // The pad holds through the loop: stop the MC instead.
      { voice: { stop: 2 } },
    ),
    finish: dnbFinish,
  },
  {
    meta: {
      id: 'afrobeat-01',
      name: 'Afrobeat',
      version: 1,
      bpm: 105,
      timeSignature: [4, 4],
      loopBars: 2,
      cover: 'cover.jpg',
      description: 'Percusión que se mueve, guitarras y sol.',
      theme: {
        id: 'afrobeat',
        stage: {
          background: '#2e7d4f',
          panel: '#f5ead0',
          outline: '#1d3b2a',
          ink: '#1d3b2a',
          glow: '#ffe08a',
          pattern: 'kente',
        },
        roles: {
          kick: '#d9480f',
          snare: '#f2b705',
          hihat: '#1b998b',
          bass: '#7b2d8b',
          voice: '#e05780',
          fx: '#2f6fd6',
          melody: '#ff9f6b',
        },
      },
      bases: [
        base('afrobeat-', 'afrobeats', 'Afrobeats', [1, 1, 1, 1, 1, 0, 0]),
        base('afrobeat-', 'amapiano', 'Amapiano', [3, 2, 5, 2, 3, 0, 1]),
        base('afrobeat-', 'fiesta', 'Fiesta', [4, 5, 4, 4, 5, 2, 0]),
      ],
    },
    recipes: withFills(
      withVariations([...afrobeatPalette(AFROBEAT_RECIPES), AFROBEAT_MELODY], 'afrobeat-', {
        fx: { half: 3 },
      }),
      'afrobeat-',
    ),
    finish: afrobeatFinish,
  },
]

/** Packs generated by `npm run generate:placeholders`, each with its own random cast. */
export const PLACEHOLDER_PACKS: PlaceholderPack[] = PACKS.map((pack, i) => ({
  ...pack,
  names: [...castFor(i, 6), MELODY_NAMES[i] as string],
}))
