/** Turns one row of kitShots.data.ts into a renderer: the trail first, then each thing in flight on top of it. */

import { hash01 } from '../drawKit';
import type { JetRenderer } from '../projectile.types';
import { heading, turned } from '../tossKit';
import type { KitShot, Motion } from './kit.types';
import { THINGS, type ThingName } from './things';
import { TRAILS } from './trails';

/** How fast a tumbling thing turns (radians per ms), and how far and fast a swaying one rocks. */
const TUMBLE_SPEED = 0.007;
const SWAY_ANGLE = 0.45;
const SWAY_SPEED = 0.009;
/** Things differ a little in size, so a spray does not look stamped. */
const SIZE_MIN = 0.88;
const SIZE_RANGE = 0.24;

function angleFor(motion: Motion, flight: number, seq: number, time: number): number {
  if (motion === 'nose') return flight;
  if (motion === 'tumble') return hash01(seq, 2) * Math.PI * 2 + time * TUMBLE_SPEED;
  if (motion === 'sway') return Math.sin(time * SWAY_SPEED + seq * 1.7) * SWAY_ANGLE;
  return 0;
}

/** The renderer for one themed gun's shot. */
export function kitRenderer(shot: KitShot<ThingName>): JetRenderer {
  const trail = TRAILS[shot.trail];
  return (f) => {
    for (const stream of f.streams) {
      trail({ g: f.gfx, stream, size: f.size, colour: f.colour, accent: f.accent, time: f.time });
      stream.forEach((p, i) => {
        if (p.seq === undefined || p.seq % shot.every !== 0) return;
        const seq = p.seq;
        const count = Math.floor(seq / shot.every);
        const draw = THINGS[shot.things[count % shot.things.length] as ThingName];
        const colour = shot.palette
          ? (shot.palette[count % shot.palette.length] as number)
          : f.colour;
        const r = f.size * shot.scale * (SIZE_MIN + SIZE_RANGE * hash01(seq));
        turned(f.gfx, p.x, p.y, angleFor(shot.motion, heading(stream, i), seq, f.time), () =>
          draw({ g: f.gfx, r, colour, accent: f.accent, seq, time: f.time }),
        );
      });
    }
  };
}
