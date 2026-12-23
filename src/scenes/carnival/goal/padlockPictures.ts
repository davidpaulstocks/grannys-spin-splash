/**
 * The premium padlock's pictures (public/sprites/ui/padlock2/, cut by tools/launcherkit/cut-padlock.py;
 * docs/PADLOCK_ART.md): their keys, and what is fetched when. The corner cage shows its padlock from the
 * first second, so Dull, Gold and the three gems come with the Carnival's first pictures; Open and the six
 * pieces are only seen at the break, after a boss, so they come behind the play.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { queuePicture } from '../../../utils/onDemandArt';

const PIECE_IDS = ['piece_1', 'piece_2', 'piece_3', 'piece_4', 'piece_5', 'piece_6'] as const;
const GEM_IDS = ['gem_1', 'gem_2', 'gem_3'] as const;
/** What the corner cage shows from its first second. */
const START_IDS = ['dull', 'gold', ...GEM_IDS] as const;
/** What only the break shows. */
const BREAK_IDS = ['open', ...PIECE_IDS] as const;

/** The padlock's texture keys: Dull (the padlock), Gold (its fill), Open, the six pieces and the three gems (pink, blue, mint). */
export const PADLOCK_ART = {
  dull: SPRITE_KEYS.padlock2('dull'),
  gold: SPRITE_KEYS.padlock2('gold'),
  open: SPRITE_KEYS.padlock2('open'),
  pieces: PIECE_IDS.map((id) => SPRITE_KEYS.padlock2(id)),
  gems: GEM_IDS.map((id) => SPRITE_KEYS.padlock2(id)),
} as const;

const queue = (scene: Phaser.Scene, ids: readonly string[]): void => {
  for (const id of ids) queuePicture(scene, SPRITE_KEYS.padlock2(id), SPRITE_KEYS.padlock2Path(id));
};

/** Queues what the corner cage shows from its first second (call with the Carnival's first pictures). */
export function queuePadlockStart(scene: Phaser.Scene): void {
  queue(scene, START_IDS);
}

/** Queues what only the break shows (call with the pictures fetched behind the play). */
export function queuePadlockBreak(scene: Phaser.Scene): void {
  queue(scene, BREAK_IDS);
}

const have = (scene: Phaser.Scene, keys: readonly string[]): boolean =>
  keys.every((k) => scene.textures.exists(k));

/** True when the painted padlock can be shown: Dull, Gold and the gems are in. */
export function padlockReady(scene: Phaser.Scene): boolean {
  return have(scene, [PADLOCK_ART.dull, PADLOCK_ART.gold, ...PADLOCK_ART.gems]);
}

/** True when the break can be shown: Open and the six pieces are in (else the padlock just goes with the cage). */
export function breakReady(scene: Phaser.Scene): boolean {
  return have(scene, [PADLOCK_ART.open, ...PADLOCK_ART.pieces]);
}
