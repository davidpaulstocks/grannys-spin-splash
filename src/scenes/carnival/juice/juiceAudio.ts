/**
 * The juice's sounds in the game: one player for every world (its voices drawn once an audio context,
 * its own small cap), and the release a throw makes. `playRelease` is what the sling calls: the twang
 * it always had and, with the juice on, a whoosh and a thwump scaled by the pull.
 */

import { JuicePlayer } from '../../../audio/hits/JuicePlayer';
import type { JuiceLayer } from '../../../audio/hits/juiceSynth';
import { playSlingTwang } from '../../../audio/SFX';
import { LOW_POWER } from '../../../config';
import { JUICE_VOICES } from './juice.data';
import { juiceOn } from './juiceArm';
import { releaseLayers } from './juiceSoundPlan';

let player: JuicePlayer | null = null;

/** The one juice player (made when first wanted). */
export function juicePlayer(): JuicePlayer {
  player ??= new JuicePlayer(LOW_POWER ? JUICE_VOICES.maxLow : JUICE_VOICES.max);
  return player;
}

/** Plays a juice sound now (silent before sound may start or when capped). */
export function playJuice(layers: readonly JuiceLayer[], pan = 0): void {
  if (layers.length > 0) juicePlayer().play(layers, pan);
}

/** A throw leaves the sling with pull `power` (0 to 1): the twang, and with the juice the whoosh and thwump. */
export function playRelease(power: number): void {
  playSlingTwang(power);
  if (juiceOn()) playJuice(releaseLayers(power));
}
