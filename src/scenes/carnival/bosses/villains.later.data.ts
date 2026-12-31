/**
 * Villains for places 7 to 24 of the journey, painted in Flow like the first six (see `villains.data.ts`).
 * Bowling to the train also have a defeated sulk; the others fall back to their hurt pose. The Space
 * Station's Captain Zorp was never painted: his pictures are taken of his own model (`tools/r3d/rig/zorp-pictures.py`).
 */

import type { Villain } from './villains.data';

export const LATER_VILLAINS: readonly Villain[] = [
  {
    placeId: 'bowling',
    name: 'Sir Gutterball',
    archetype: 'bomber',
    poses: {
      idle: 'gutter_idle',
      windup: 'gutter_windup',
      hurt: 'gutter_hurt',
      defeated: 'gutter_defeated',
    },
    weak: { x: 0, y: -0.12, r: 0.15 },
    sizePx: 520,
  },
  {
    placeId: 'office',
    name: 'Mr Shred',
    archetype: 'ringer',
    poses: {
      idle: 'shred_idle',
      windup: 'shred_windup',
      hurt: 'shred_hurt',
      defeated: 'shred_defeated',
    },
    weak: { x: 0, y: -0.2, r: 0.14 },
    sizePx: 520,
  },
  {
    placeId: 'stadium',
    name: 'Referee Red-Card',
    archetype: 'fanner',
    poses: {
      idle: 'referee_idle',
      windup: 'referee_windup',
      hurt: 'referee_hurt',
      defeated: 'referee_defeated',
    },
    weak: { x: 0, y: -0.25, r: 0.12 },
    sizePx: 520,
  },
  {
    placeId: 'cricket',
    name: 'Sir Howzat',
    archetype: 'sprinkler',
    poses: {
      idle: 'howzat_idle',
      windup: 'howzat_windup',
      hurt: 'howzat_hurt',
      defeated: 'howzat_defeated',
    },
    weak: { x: 0, y: -0.3, r: 0.1 },
    sizePx: 540,
  },
  {
    placeId: 'car',
    name: 'Roadhog Rev',
    archetype: 'bomber',
    poses: {
      idle: 'rev_idle',
      windup: 'rev_windup',
      hurt: 'rev_hurt',
      defeated: 'rev_defeated',
    },
    weak: { x: 0, y: -0.05, r: 0.14 },
    sizePx: 540,
  },
  {
    placeId: 'train',
    name: 'Black Cinder',
    archetype: 'fanner',
    poses: {
      idle: 'cinder_idle',
      windup: 'cinder_windup',
      hurt: 'cinder_hurt',
      defeated: 'cinder_defeated',
    },
    weak: { x: 0.05, y: -0.1, r: 0.14 },
    sizePx: 540,
  },
  {
    placeId: 'saloon',
    name: 'Black Bart',
    archetype: 'bomber',
    poses: {
      idle: 'bart_idle',
      windup: 'bart_windup',
      hurt: 'bart_hurt',
    },
    weak: { x: 0, y: -0.3, r: 0.11 },
    sizePx: 520,
  },
  {
    placeId: 'desert',
    name: 'Sting Sultan',
    archetype: 'ringer',
    poses: {
      idle: 'sultan_idle',
      windup: 'sultan_windup',
      hurt: 'sultan_hurt',
    },
    weak: { x: 0, y: -0.05, r: 0.13 },
    sizePx: 540,
  },
  {
    placeId: 'jungle',
    name: 'Grumbo',
    archetype: 'sprinkler',
    poses: {
      idle: 'grumbo_idle',
      windup: 'grumbo_windup',
      hurt: 'grumbo_hurt',
    },
    weak: { x: 0, y: -0.2, r: 0.14 },
    sizePx: 540,
  },
  {
    placeId: 'dino',
    name: 'Rex Rumble',
    archetype: 'fanner',
    poses: {
      idle: 'rumble_idle',
      windup: 'rumble_windup',
      hurt: 'rumble_hurt',
    },
    weak: { x: 0.1, y: -0.25, r: 0.13 },
    sizePx: 540,
  },
  {
    placeId: 'beach',
    name: 'Baron Fin',
    archetype: 'bomber',
    poses: {
      idle: 'baronfin_idle',
      windup: 'baronfin_windup',
      hurt: 'baronfin_hurt',
    },
    weak: { x: -0.1, y: -0.25, r: 0.13 },
    sizePx: 520,
  },
  {
    placeId: 'speedboat',
    name: 'Mad Mine',
    archetype: 'ringer',
    poses: {
      idle: 'madmine_idle',
      windup: 'madmine_windup',
      hurt: 'madmine_hurt',
    },
    weak: { x: 0, y: -0.1, r: 0.15 },
    sizePx: 500,
  },
  {
    placeId: 'ship',
    name: 'Captain Cutlass',
    archetype: 'ringer',
    poses: {
      idle: 'cutlass_idle',
      windup: 'cutlass_windup',
      hurt: 'cutlass_hurt',
    },
    // The skull on his hat, so that the ring never lies over his face.
    weak: { x: 0, y: -0.38, r: 0.11 },
    sizePx: 520,
  },
  {
    placeId: 'sea',
    name: 'Deep Gloom',
    archetype: 'sprinkler',
    poses: {
      idle: 'gloom_idle',
      windup: 'gloom_windup',
      hurt: 'gloom_hurt',
    },
    weak: { x: 0, y: -0.1, r: 0.15 },
    sizePx: 520,
  },
  {
    placeId: 'castle',
    name: 'Sir Clank-a-lot',
    archetype: 'fanner',
    poses: {
      idle: 'clank_idle',
      windup: 'clank_windup',
      hurt: 'clank_hurt',
    },
    weak: { x: 0, y: -0.3, r: 0.11 },
    sizePx: 540,
  },
  {
    placeId: 'haunted',
    name: 'Baron Boo-Hoo',
    archetype: 'ringer',
    poses: {
      idle: 'boohoo_idle',
      windup: 'boohoo_windup',
      hurt: 'boohoo_hurt',
    },
    weak: { x: 0, y: -0.15, r: 0.14 },
    sizePx: 520,
  },
  {
    placeId: 'mountains',
    name: 'Grizzle',
    archetype: 'bomber',
    poses: {
      idle: 'grizzle_idle',
      windup: 'grizzle_windup',
      hurt: 'grizzle_hurt',
    },
    // In the beard: the aim's ring leaves his eyes clear.
    weak: { x: 0, y: 0.02, r: 0.13 },
    sizePx: 540,
  },
  {
    placeId: 'antarctica',
    name: 'Admiral Fang',
    archetype: 'sprinkler',
    poses: {
      idle: 'fang_idle',
      windup: 'fang_windup',
      hurt: 'fang_hurt',
    },
    weak: { x: 0, y: -0.1, r: 0.13 },
    sizePx: 520,
  },
  {
    placeId: 'space',
    name: 'Captain Zorp',
    archetype: 'ringer',
    poses: {
      idle: 'zorp_idle',
      windup: 'zorp_windup',
      hurt: 'zorp_hurt',
      defeated: 'zorp_defeated',
    },
    weak: { x: 0, y: -0.11, r: 0.12 },
    sizePx: 520,
  },
];
