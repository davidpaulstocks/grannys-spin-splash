/** Feeds the orchestra from the Show's wall each frame: the full band is seated from the start, a musician not yet on stage has no charge. */

import { audioOrchestra } from '../../audio/AudioOrchestra';
import { MAX_SPINNER_SPEED } from '../../entities/spinner/spinner.data';
import type { WorldDef } from '../../entities/world/world.types';
import { ACT_COUNT, fullBand } from './showRules';
import type { ShowWall } from './ShowWall';

/** The score's arc (how big the room sounds) at the start of each act: the last act reaches the finale's strings. */
const ARC_BY_ACT = [0.1, 0.43, 0.78] as const;

/** One frame: every seat's charge, and the arc of the act being played. */
export function feedOrchestra(world: WorldDef, wall: ShowWall, act: number): void {
  const charges = new Array<number>(fullBand(world)).fill(0);
  wall.charges(MAX_SPINNER_SPEED).forEach((c, i) => (charges[i] = c));
  audioOrchestra.updateMix(charges.map((charge) => ({ charge })));
  audioOrchestra.setRoundProgress(ARC_BY_ACT[Math.min(act, ACT_COUNT - 1)] ?? 0);
}
