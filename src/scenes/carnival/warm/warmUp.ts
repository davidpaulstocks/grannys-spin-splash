/**
 * The carnival's warm-up: shapes that used to be baked the first time they appeared (a marked
 * target, a swooper, the Great Gong's ring, the boss's emotes, the freed wrap-up's rays) each cost
 * a slow frame in the middle of play; measured on a desk slowed six times, 13 to 56 ms each. They
 * are now baked a few a frame in the second after a world is built, while its opening plays.
 * Textures are shared by every world, so only the first world has anything to do.
 */

import Phaser from 'phaser';

import { waterSound } from '../../../audio/WaterSound';
import { TYPE_SCALE } from '../../../utils/typography';
import { bakeEmotes } from '../bosses/BossEmote';
import { bakeFreedArt } from '../freed/freedArt';
import { bakeShockRing } from '../greatgong/greatGongArt';
import { bakeMarkArt } from '../markArt';
import { bakeSwoopArt } from '../rails/swooperArt';
import { bakeWaveArt } from '../waves/waveArt';
import { warmFonts } from './warmFonts';
import { WarmQueue, type WarmJob } from './warmQueue';

function jobs(scene: Phaser.Scene): WarmJob[] {
  return [
    { name: 'marks', run: () => bakeMarkArt(scene) },
    { name: 'fonts', run: () => warmFonts(TYPE_SCALE) },
    { name: 'wave stamp', run: () => bakeWaveArt(scene) },
    // The first shot otherwise builds the water's noise and spray chain as it fires.
    { name: 'water sound', run: () => waterSound.prime() },
    { name: 'swooper', run: () => bakeSwoopArt(scene) },
    { name: 'gong ring', run: () => bakeShockRing(scene) },
    { name: 'emotes', run: () => bakeEmotes(scene) },
    { name: 'freed', run: () => bakeFreedArt(scene) },
  ];
}

/** Starts the warm-up for a world just built; it stops itself when done or when the scene shuts down. */
export function warmCarnival(scene: Phaser.Scene): WarmQueue {
  const queue = new WarmQueue(jobs(scene), () => performance.now());
  const tick = (): void => {
    queue.step();
    if (queue.done) off();
  };
  const off = (): void => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, tick);
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, off);
  return queue;
}
