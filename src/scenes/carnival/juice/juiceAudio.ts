/**
 * The juice's sounds in the game: one player for every world (its voices drawn once an audio context,
 * its own small cap), and the release a throw makes. `playRelease` is what the sling calls: the twang
 * it always had and, with the juice on, a whoosh and a thwump scaled by the pull.
 */

import { JuicePlayer } from '../../../audio/hits/JuicePlayer';
import type { JuiceLayer } from '../../../audio/hits/juiceSynth';
import { playSlingTwang } from '../../../audio/SFX';
import { chargeSound, engineReleaseSound } from '../../../audio/engines/engineSound';
import { engOn } from '../launchers/engArm';
import { engineOf } from '../launchers/engineRules';
import { launcherInHand } from '../rig/band/bandLauncher';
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

/**
 * A throw leaves the sling with pull `power` (0 to 1): the twang (under the `eng` arm, launcher
 * `gunId`'s engine's own release), and with the juice the whoosh and thwump.
 */
export function playRelease(power: number, gunId?: string): void {
  const e = gunId && engOn() ? engineOf(gunId) : null;
  if (!e || !engineReleaseSound(e.engine, e.scale, power)) playSlingTwang(power);
  if (juiceOn()) playJuice(releaseLayers(power));
}

/** The pull is at `pull` (0 to 1): under the `eng` arm, the launcher in hand's engine creaks, hums or ticks as it passes each step. */
export function playCharge(pull: number): void {
  if (!engOn()) return;
  const e = engineOf(launcherInHand());
  chargeSound(e.engine, e.scale, pull);
}
