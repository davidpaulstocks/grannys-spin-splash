/**
 * The drama rig's scripts, as data: each row is (t ms, action, params). The CAGING shot list and
 * the FREEING shot list are here; swapping the creature, boss or cage is one DRAMA_CAST row.
 */

import { CAGE } from '../carnival.data';

export type DramaAction =
  | 'silhouette' //  a boss silhouette on the horizon
  | 'shadow' //      a shadow sweeps the stage
  | 'freeze' //      the creature freezes
  | 'swoop' //       the warden comes in
  | 'slam' //        the cage slams down: dust ring, shockwave, shake
  | 'glint' //       the bars glint
  | 'suck' //        the music is sucked away (band drops, filter closes)
  | 'drain' //       colour drains, a vignette closes
  | 'lock' //        padlock n cracks (hit-stop, flash)
  | 'blast' //       the final blast
  | 'explode' //     the cage explodes in slow motion
  | 'leap' //        the creature leaps and celebrates
  | 'flood' //       colour floods back
  | 'fireworks' //   fireworks over the stage
  | 'zoom' //        camera zoom (p.k) over p.ms
  | 'shake' //       camera shake
  | 'hitstop' //     a freeze of p.ms
  | 'slowmo'; //     slow motion for p.ms

export interface DramaRow {
  readonly t: number;
  readonly action: DramaAction;
  readonly p?: Readonly<Record<string, number>>;
}

/** The caging shot list. The cage's own clock (ARC in arc.data.ts) lines up with `swoop` and `slam`. */
export const CAGING: readonly DramaRow[] = [
  { t: 0, action: 'silhouette' },
  { t: 300, action: 'shadow', p: { ms: 900 } },
  { t: 900, action: 'freeze' },
  { t: 1200, action: 'swoop' },
  { t: 1200, action: 'zoom', p: { k: 1.04, ms: 1000 } },
  { t: 2400, action: 'slam' },
  { t: 2400, action: 'hitstop', p: { ms: 110 } },
  { t: 2400, action: 'shake', p: { big: 1 } },
  { t: 2400, action: 'zoom', p: { k: 1, ms: 400 } },
  { t: 2750, action: 'glint' },
  { t: 2900, action: 'suck' },
  { t: 3000, action: 'drain' },
];

/** A world that opens at once (`fastworlds/`): the cage hangs there, its bars glint and the colour drains while the player throws. */
export const ALREADY_CAGED: readonly DramaRow[] = [
  { t: 0, action: 'drain' },
  { t: 300, action: 'glint' },
];

/** The freeing shot list; `lock` rows are skipped by play (progress breaks the locks) but run by the rig loop. */
export const FREEING: readonly DramaRow[] = [
  { t: 0, action: 'lock', p: { n: 1 } },
  { t: 700, action: 'lock', p: { n: 2 } },
  { t: 1400, action: 'lock', p: { n: 3 } },
  { t: 1900, action: 'zoom', p: { k: 1.12, ms: 500 } },
  { t: 2400, action: 'blast' },
  { t: 2450, action: 'hitstop', p: { ms: 160 } },
  { t: 2600, action: 'slowmo', p: { ms: 900 } },
  { t: 2600, action: 'explode' },
  { t: 2600, action: 'zoom', p: { k: 1, ms: 700 } },
  { t: 3000, action: 'leap' },
  { t: 3300, action: 'flood' },
  { t: 3700, action: 'fireworks', p: { n: 5 } },
];

/** The final spray's camera push onto the cage. */
export const CAGE_PUSH: readonly DramaRow[] = [
  { t: 0, action: 'zoom', p: { k: CAGE.pushZoom, ms: 700 } },
];

/** The final lock bursts: a white blast, hit-stop, slow motion, the cage in cropped pieces, the leap, colour back, fireworks. */
export const CAGE_BURST: readonly DramaRow[] = [
  { t: 0, action: 'blast' },
  { t: 0, action: 'hitstop', p: { ms: CAGE.burstStopMs } },
  { t: 40, action: 'shake', p: { big: 1 } },
  { t: 60, action: 'slowmo', p: { ms: CAGE.burstSlowMs } },
  { t: 60, action: 'explode' },
  { t: 60, action: 'zoom', p: { k: 1, ms: 900 } },
  { t: 700, action: 'leap' },
  { t: 900, action: 'flood' },
  { t: 1300, action: 'fireworks', p: { n: 7 } },
];

/** A cast: who is caged, who cages them, and the cage. One row swaps all three. */
export interface DramaCast {
  readonly id: string;
  readonly creaturePlace: string;
  readonly bossDef: string;
  readonly cage: 'default';
}

export const DRAMA_CAST: readonly DramaCast[] = [
  { id: 'boss_bloomers', creaturePlace: 'garden', bossDef: 'boss_bloomers', cage: 'default' },
  { id: 'boss_dragon', creaturePlace: 'jungle', bossDef: 'boss_dragon', cage: 'default' },
  { id: 'boss_chest', creaturePlace: 'disco', bossDef: 'boss_chest', cage: 'default' },
  { id: 'boss_crab', creaturePlace: 'ship', bossDef: 'boss_crab', cage: 'default' },
];

/** The loop's gaps, ms: held on the caged scene, then on the freed one. */
export const RIG_HOLD_CAGED_MS = 1800;
export const RIG_HOLD_FREE_MS = 2600;
export const SHADOW_ALPHA = 0.55;
export const VIGNETTE_ALPHA = 0.4;
export const FIREWORK_COLOURS: readonly number[] = [0xffc93c, 0xff6ba8, 0x4db3e5, 0x7fd9a8];

/** Where the freeing list starts in play: the boss is down, so the padlock rows are behind it. */
export const FREEING_START_MS = 2300;

/** The shot lists' camera zooms (the cage push, the burst's pull-back): off since playtest 25f, so the camera never leaves the launcher at the end of a place. */
export const DRAMA_CAMERA_ZOOM = false;
