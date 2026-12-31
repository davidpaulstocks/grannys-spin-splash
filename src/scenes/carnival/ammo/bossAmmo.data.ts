/**
 * Every boss throws its own thing and fights its own way (owner, 2026-12-22: "the boss's projectiles
 * look the same"; "diversify the boss attacks beyond floating left to right"). One line per boss in
 * each table below: the painted missile and how it turns, how it flies, what it leaves behind, how
 * the boss shows it and how the boss itself moves. The pictures are Gemini paintings cut by
 * `tools/cut-boss-ammo.py` into `public/sprites/villains/ammo/<id>.webp` (Captain Zorp's
 * is taken of a model, `tools/r3d/rig/zorp_ammo.py`); a boss with no row (the old bosses) throws the
 * baked bomb. The table is set out for people in docs/CARNIVAL_BOSS_AMMO.md, and tests/unit/bossAmmo.test.ts keeps neighbours on the journey different.
 */

import type {
  AmmoDef,
  BitId,
  CameBackId,
  DriftId,
  MotionId,
  PopId,
  RoamId,
  StrikeId,
  TellId,
} from './ammo.types';

/** The villains with a painted missile, in journey order (each is its picture's file name). */
export const AMMO_IDS = [
  'crow_bar',
  'chef',
  'rivet',
  'jack',
  'grimm',
  'glitter',
  'gutter',
  'shred',
  'referee',
  'howzat',
  'rev',
  'cinder',
  'bart',
  'sultan',
  'grumbo',
  'rumble',
  'baronfin',
  'madmine',
  'cutlass',
  'gloom',
  'clank',
  'boohoo',
  'grizzle',
  'fang',
  'zorp',
] as const;
export type AmmoId = (typeof AMMO_IDS)[number];

/** The place each of them is the villain of. */
export const AMMO_PLACE: Readonly<Record<AmmoId, string>> = {
  crow_bar: 'garden',
  chef: 'kitchen',
  rivet: 'workshop',
  jack: 'toyshop',
  grimm: 'funfair',
  glitter: 'disco',
  gutter: 'bowling',
  shred: 'office',
  referee: 'stadium',
  howzat: 'cricket',
  rev: 'car',
  cinder: 'train',
  bart: 'saloon',
  sultan: 'desert',
  grumbo: 'jungle',
  rumble: 'dino',
  baronfin: 'beach',
  madmine: 'speedboat',
  cutlass: 'ship',
  gloom: 'sea',
  clank: 'castle',
  boohoo: 'haunted',
  grizzle: 'mountains',
  fang: 'antarctica',
  zorp: 'space',
};

const DEG = Math.PI / 180;

/** The picture: [what it is, longest side px, spin rad/s, rock rad, rock Hz, nose angle deg or null, grows from]. */
type Look = readonly [string, number, number, number, number, number | null, number];
export const AMMO_LOOK: Readonly<Record<AmmoId, Look>> = {
  crow_bar: ["Jack-o'-lantern pumpkin", 88, 1.8, 0, 0, null, 1],
  chef: ['Frying pan with a fried egg', 94, 7, 0, 0, null, 1],
  rivet: ['Red-hot rusty bolt', 90, 0, 0.06, 14, 135, 1],
  jack: ['Wind-up chattering teeth', 92, 0, 0.22, 9, null, 1],
  grimm: ['Flaming circus hoop', 98, -9, 0, 0, null, 1],
  glitter: ['Disco-ball bat', 104, 0, 0.3, 5, null, 1],
  gutter: ['Angry bowling pin', 98, -6, 0, 0, null, 1],
  shred: ['Sheet-music paper plane', 98, 0, 0.12, 2.5, -35, 1],
  referee: ['Angry football', 88, 5, 0, 0, null, 1],
  howzat: ['Cricket bat', 102, 8, 0, 0, null, 1],
  rev: ['Burning tyre', 92, 10, 0, 0, null, 1],
  cinder: ['Red-hot lump of coal', 90, 1.2, 0, 0, null, 1],
  bart: ['Lucky horseshoe', 88, 9, 0, 0, null, 1],
  sultan: ['Blob of green goo', 92, 0, 0.16, 4, null, 1],
  grumbo: ['Angry banana', 94, -8, 0, 0, null, 1],
  rumble: ['Dinosaur bone', 102, 6, 0, 0, null, 1],
  baronfin: ['Angry starfish', 92, 10, 0, 0, null, 1],
  madmine: ['Shark-grin torpedo', 106, 0, 0.05, 11, 158, 1],
  cutlass: ["Ship's anchor", 102, 0, 0.5, 1.5, null, 1],
  gloom: ['Baby anglerfish', 98, 0, 0.14, 3, 0, 1],
  clank: ['Rocket-punch gauntlet', 102, 0, 0.05, 12, -38, 1],
  boohoo: ['Cheeky little ghost', 98, 0, 0.24, 1.6, null, 1],
  grizzle: ['Angry snowball', 96, 2.5, 0, 0, null, 0.7],
  fang: ['Belly-sliding penguin', 102, 0, 0.12, 6, -33, 1],
  zorp: ['Angry little planet', 104, 0, 0.3, 2.2, null, 1],
};

/** The flight and the fight: [missile motion, its reach 0 to 1, the boss's roam, the boss's strike]. */
type Fight = readonly [MotionId, number, RoamId, StrikeId];
export const AMMO_FIGHT: Readonly<Record<AmmoId, Fight>> = {
  crow_bar: ['lob', 0.8, 'sway', 'lunge'],
  chef: ['tumble', 0, 'pace', 'rush'],
  rivet: ['corkscrew', 0.8, 'bob', 'slam'],
  jack: ['bounce', 1, 'bob', 'hop'],
  grimm: ['boomerang', 0.9, 'pace', 'whirl'],
  glitter: ['zigzag', 0.7, 'figure8', 'swoop'],
  gutter: ['tumble', 0, 'prowl', 'roll'],
  shred: ['flutter', 0.9, 'pace', 'lunge'],
  referee: ['bounce', 0.9, 'pace', 'rush'],
  howzat: ['boomerang', 1, 'sway', 'hop'],
  rev: ['zigzag', 0.9, 'prowl', 'lunge'],
  cinder: ['lob', 1, 'prowl', 'rush'],
  bart: ['tumble', 0, 'pace', 'whirl'],
  sultan: ['wobble', 0.9, 'prowl', 'hop'],
  grumbo: ['boomerang', 0.8, 'bob', 'slam'],
  rumble: ['bounce', 0.8, 'pace', 'lunge'],
  baronfin: ['tumble', 0, 'figure8', 'swoop'],
  madmine: ['corkscrew', 1, 'bob', 'roll'],
  cutlass: ['lob', 0.9, 'pace', 'rush'],
  gloom: ['wobble', 1, 'figure8', 'lunge'],
  clank: ['zigzag', 1, 'pace', 'slam'],
  boohoo: ['flutter', 1, 'figure8', 'swoop'],
  grizzle: ['lob', 0.7, 'bob', 'hop'],
  fang: ['bounce', 0.7, 'sway', 'rush'],
  zorp: ['corkscrew', 0.9, 'figure8', 'whirl'],
};

/** The trail it leaves in the air: [bit, how it drifts, colours]. */
type Trail = readonly [BitId, DriftId, readonly number[]];
export const AMMO_TRAIL: Readonly<Record<AmmoId, Trail>> = {
  crow_bar: ['leaf', 'sway', [0x7fa650, 0xd9b45a]],
  chef: ['puff', 'rise', [0xffffff, 0xe6e6e6]],
  rivet: ['spark', 'fall', [0xffb03c, 0xff6a1a]],
  jack: ['ring', 'hang', [0xffd23c, 0xc9c9c9]],
  grimm: ['flame', 'rise', [0xff8a3d, 0xffd23c]],
  glitter: ['spark', 'hang', [0xff6ba8, 0x4db3e5, 0xffc93c]],
  gutter: ['puff', 'hang', [0xd8c8a8]],
  shred: ['scrap', 'sway', [0xf3ead2, 0xbcd4e8]],
  referee: ['chunk', 'fall', [0x5fa046, 0x7a5a3a]],
  howzat: ['puff', 'hang', [0xd9b77a]],
  rev: ['puff', 'rise', [0x3a3a44, 0x6b6f8c]],
  cinder: ['spark', 'fall', [0xff5a1a, 0xffb03c]],
  bart: ['spark', 'hang', [0xdfe8f5, 0x9fb4d0]],
  sultan: ['drip', 'fall', [0x86d93a, 0x4fae2a]],
  grumbo: ['leaf', 'sway', [0xffd84a, 0xf2b530]],
  rumble: ['chunk', 'fall', [0xefe6c8, 0xcbbf9a]],
  baronfin: ['drip', 'fall', [0x4db3e5, 0xbfe6ff]],
  madmine: ['bubble', 'rise', [0xffffff, 0xbfe6ff]],
  cutlass: ['drip', 'fall', [0x4db3e5, 0x8a8f9c]],
  gloom: ['puff', 'hang', [0xfff1a8, 0xa58ad8]],
  clank: ['flame', 'hang', [0xff8a3d, 0xffd23c]],
  boohoo: ['puff', 'hang', [0xcff5e0, 0x9fe8c8]],
  grizzle: ['flake', 'sway', [0xffffff, 0xbfe6ff]],
  fang: ['chunk', 'fall', [0xbfe6ff, 0xffffff]],
  zorp: ['ring', 'sway', [0x8ff0ff, 0xffd23c, 0xb98cff]],
};

/** The feel: [wind-up tell, pop sound, burst bit, burst colours, glow and landing-mark colour]. */
type Feel = readonly [TellId, PopId, BitId, readonly number[], number];
export const AMMO_FEEL: Readonly<Record<AmmoId, Feel>> = {
  crow_bar: ['raise', 'squash', 'chunk', [0xf08a24, 0xffc93c], 0xf08a24],
  chef: ['twirl', 'clang', 'drip', [0xffd23c, 0xffffff], 0xffd23c],
  rivet: ['rev', 'clang', 'chunk', [0x9a6a4a, 0xc9c9c9], 0xff6a1a],
  jack: ['wind', 'boing', 'chunk', [0xffffff, 0xe05a5a], 0xe05a5a],
  grimm: ['twirl', 'poof', 'flame', [0xff8a3d, 0xffd23c], 0xff8a3d],
  glitter: ['conjure', 'tinkle', 'spark', [0xffffff, 0xb07cff], 0xb07cff],
  gutter: ['pump', 'bonk', 'chunk', [0xf5efe0, 0xd0342c], 0xd0342c],
  shred: ['aim', 'paper', 'scrap', [0xf3ead2, 0xbcd4e8], 0xbcd4e8],
  referee: ['juggle', 'pfff', 'puff', [0xffffff, 0x3a3a44], 0x5fa046],
  howzat: ['raise', 'bonk', 'chunk', [0xd9b77a, 0xb03a2e], 0xd9b77a],
  rev: ['rev', 'pfff', 'puff', [0x3a3a44, 0xff6a1a], 0xff6a1a],
  cinder: ['pump', 'crack', 'chunk', [0x2a2a30, 0xff6a1a], 0xff5a1a],
  bart: ['twirl', 'clang', 'spark', [0xdfe8f5, 0x9fb4d0], 0x9fb4d0],
  sultan: ['pump', 'splat', 'drip', [0x86d93a, 0x4fae2a], 0x86d93a],
  grumbo: ['juggle', 'squash', 'scrap', [0xffd84a, 0xfff3b0], 0xffd84a],
  rumble: ['raise', 'bonk', 'chunk', [0xefe6c8, 0xcbbf9a], 0xefe6c8],
  baronfin: ['aim', 'splat', 'drip', [0xf2785c, 0x4db3e5], 0xf2785c],
  madmine: ['aim', 'poof', 'bubble', [0xffffff, 0xf2c230], 0xf2c230],
  cutlass: ['raise', 'clang', 'spark', [0xc9c9c9, 0x4db3e5], 0x6f7f8c],
  gloom: ['conjure', 'poof', 'bubble', [0xbfe6ff, 0xfff1a8], 0xfff1a8],
  clank: ['wind', 'clang', 'spark', [0xc9d2dc, 0xff8a3d], 0xff8a3d],
  boohoo: ['conjure', 'poof', 'puff', [0xcff5e0, 0xffffff], 0x9fe8c8],
  grizzle: ['pump', 'poof', 'flake', [0xffffff, 0xbfe6ff], 0xbfe6ff],
  fang: ['aim', 'boing', 'chunk', [0xbfe6ff, 0xffffff], 0xf5a030],
  zorp: ['conjure', 'tinkle', 'ring', [0xff6fb0, 0xffd23c], 0xff6fb0],
};

/** What his own thing does to him when it comes back (`duel/cameBack.ts`): how it lands on his face, and its sound under the bonk. */
export const AMMO_BACK: Readonly<Record<AmmoId, readonly [CameBackId, PopId]>> = {
  crow_bar: ['splat', 'squash'],
  chef: ['stick', 'splat'],
  rivet: ['bounce', 'clang'],
  jack: ['stick', 'boing'],
  grimm: ['drop', 'poof'],
  glitter: ['orbit', 'tinkle'],
  gutter: ['bounce', 'bonk'],
  shred: ['splat', 'paper'],
  referee: ['bounce', 'pfff'],
  howzat: ['bounce', 'crack'],
  rev: ['drop', 'pfff'],
  cinder: ['splat', 'crack'],
  bart: ['drop', 'clang'],
  sultan: ['stick', 'splat'],
  grumbo: ['bounce', 'squash'],
  rumble: ['stick', 'bonk'],
  baronfin: ['stick', 'splat'],
  madmine: ['orbit', 'poof'],
  cutlass: ['drop', 'clang'],
  gloom: ['orbit', 'poof'],
  clank: ['bounce', 'clang'],
  boohoo: ['orbit', 'poof'],
  grizzle: ['splat', 'poof'],
  fang: ['bounce', 'boing'],
  zorp: ['orbit', 'tinkle'],
};

/** The baked bomb a boss with no painted missile throws (today's look, kept as the fallback). */
export const BOMB_AMMO: AmmoDef = {
  id: 'bomb',
  name: 'Angry bomb',
  sizePx: 110,
  motion: 'straight',
  amp: 0,
  spin: 0,
  rock: [0.22, 1.4],
  facing: null,
  growFrom: 1,
  trail: { bit: 'spark', tints: [0xffc93c], drift: 'hang' },
  tell: 'pump',
  roam: 'sway',
  strike: 'throw',
  pop: 'poof',
  burst: { bit: 'spark', tints: [0xffc93c, 0xff8a3d], drift: 'fall' },
  glow: 0xff8a3d,
};

/** The whole definition of a painted missile. */
export function ammoDef(id: AmmoId): AmmoDef {
  const [name, sizePx, spin, rockAmp, rockHz, nose, growFrom] = AMMO_LOOK[id];
  const [motion, amp, roam, strike] = AMMO_FIGHT[id];
  const [bit, drift, tints] = AMMO_TRAIL[id];
  const [tell, pop, burstBit, burstTints, glow] = AMMO_FEEL[id];
  return {
    id,
    name,
    sizePx,
    motion,
    amp,
    spin,
    rock: [rockAmp, rockHz],
    facing: nose === null ? null : nose * DEG,
    growFrom,
    trail: { bit, tints, drift },
    tell,
    roam,
    strike,
    pop,
    burst: { bit: burstBit, tints: burstTints, drift: 'fall' },
    glow,
  };
}

/** The ammo of a place's boss: its villain's own, or the bomb. */
export function ammoFor(placeId: string): AmmoDef {
  const id = AMMO_IDS.find((a) => AMMO_PLACE[a] === placeId);
  return id ? ammoDef(id) : BOMB_AMMO;
}
