/**
 * The order of a frame, the order modules start in, and where water goes (LEAD ONLY). Pure apart
 * from calling the ports it is handed, so the orders are unit-tested.
 */

import { SPLASH_SCALE } from './restore.data';
import type { Landing, RestorePorts, RestoreRun, WaterTaker } from './restore.types';

type PortName = keyof RestorePorts;

/**
 * Who starts first. calm/ before anything asks it for a slot; wash/ and cast/ before the modules
 * that read them; script/ after everything it drives; hose/ late, so no water lands before the
 * stage is set; opening/ last, so the gust plays over a scene that is ready.
 */
export const START_ORDER: readonly PortName[] = [
  'calm',
  'wash',
  'cast',
  'leader',
  'row',
  'gifts',
  'travel',
  'twists',
  'sound',
  'guide',
  'script',
  'hose',
  'opening',
];

/**
 * One frame, in this order: the gust; the water (its landings are routed as they happen); what the
 * water changed (cast, twists, leader, gifts, travel); the script that hears it; the guide, which
 * reads the settled state; the sound mix; the colour layer's one erase; calm's budget last.
 */
export const FRAME_ORDER: readonly PortName[] = [
  'opening',
  'hose',
  'cast',
  'twists',
  'leader',
  'row',
  'gifts',
  'travel',
  'script',
  'guide',
  'sound',
  'wash',
  'calm',
];

/**
 * Who is offered a landing, first to last; the first to take it stops it there. A Dry-ling or a
 * creature sits in front of what it guards, the wrapped box and the bus are buttons, the open cage
 * comes before the musicians behind it.
 */
export const WATER_ORDER: readonly ('twists' | 'gifts' | 'travel' | 'leader' | 'cast')[] = [
  'twists',
  'gifts',
  'travel',
  'leader',
  'cast',
];

/** The colour a landing leaves, px: the brush, a splash `SPLASH_SCALE` times wider. */
export function landingRadius(brush: number, splash: boolean): number {
  return brush * (splash ? SPLASH_SCALE : 1);
}

/**
 * Every landing stamps the colour layer; then the first module in `WATER_ORDER` that takes it keeps
 * it. Fresh colour (cells newly coloured) also feeds the glowing musician through `cast.feed`, so
 * painting anywhere visibly helps (wave 3), unless a twist, gift, bus or the cage took the water.
 */
export function routeWater(ports: RestorePorts, run: RestoreRun, landing: Landing): void {
  if (run.leaving) return;
  const fresh = ports.wash.stamp(
    landing.x,
    landing.y,
    landingRadius(ports.gifts.brushRadius(), landing.splash),
  );
  const soakSeconds = landing.seconds * ports.gifts.soakPower();
  for (const name of WATER_ORDER) {
    const taker: WaterTaker = ports[name];
    if (!taker.takeWater(landing, soakSeconds)) continue;
    // A twist, gift, bus or the cage kept this water; only the cast's own landings go on to feed.
    if (name !== 'cast') return;
    break;
  }
  if (fresh > 0) ports.cast.feed(fresh, landing);
}

/** One frame of every module, unless a hit-stop holds it. */
export function runRestoreFrame(ports: RestorePorts, time: number, delta: number): void {
  if (ports.calm.frozen(time)) return;
  for (const name of FRAME_ORDER) ports[name].update(time, delta);
}

/** Starts every module once, in `START_ORDER`. */
export function startRestorePorts(ports: RestorePorts): void {
  for (const name of START_ORDER) ports[name].start();
}

/** Destroys every module, the reverse of the start order. */
export function destroyRestorePorts(ports: RestorePorts): void {
  for (const name of [...START_ORDER].reverse()) ports[name].destroy();
}
