/** The paper theatre's arithmetic (pure, unit-tested). */

import { featureOn } from '../../systems/featureSwitch';
import { PAPER, PAPER_ON } from './theatre.data';

export const paperOn = (): boolean => featureOn('paper', PAPER_ON);

/** What the stage's shader is told: nothing at all on the light setting. */
export function paperFor(sharp: boolean, height: number, on: boolean = paperOn()) {
  const k = on && sharp ? 1 : 0;
  return { rim: PAPER.rim * k, sway: PAPER.sway * height * k };
}

/** The rock of a creature just hit, radians: `squash` falls 1 to 0 after a hit that did not finish it; `flungS` counts its flight. Nothing at rest. */
export function cutoutWobble(squash: number, flungS: number, on: boolean = paperOn()): number {
  if (!on) return 0;
  if (flungS > 0)
    return (
      PAPER.wobble *
      Math.exp(-flungS * PAPER.flightFade) *
      Math.sin(flungS * PAPER.flightHz * Math.PI * 2)
    );
  const s = Math.min(1, Math.max(0, squash));
  return PAPER.wobble * s * Math.sin((1 - s) * PAPER.rocks * Math.PI * 2);
}
