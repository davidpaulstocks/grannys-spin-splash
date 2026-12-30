/**
 * The band steps back under a kill. It has a gain of its own behind the band's bus, so it multiplies with the
 * bus's other fades (a lost heart, the map) and never fights them, and the master's mute still covers it.
 */

import { audioBus } from '../AudioBus';
import { BAND_BUS } from '../AudioOrchestra';
import { DUCK_IN_S, DUCK_OUT_S, nextDuck, type Duck, type DuckState } from './duckRules';

let state: DuckState | null = null;
let on: BaseAudioContext | null = null;

/** Writes a duck onto `gain`: down at once, held, and back (any context: the game's, or an offline one). */
export function scheduleDuck(gain: AudioParam, d: DuckState, nowS: number): void {
  gain.cancelScheduledValues(nowS);
  gain.setTargetAtTime(d.to, nowS, DUCK_IN_S);
  gain.setTargetAtTime(1, d.until, DUCK_OUT_S);
}

/** Ducks the band now (nothing when sound has not started or is muted). */
export function duckBandUnder(duck: Duck): void {
  const ctx = audioBus.context;
  if (!ctx || !audioBus.ready || ctx.state !== 'running') return;
  const node = audioBus.trimAfter(BAND_BUS);
  if (!node) return;
  if (on !== ctx) state = null;
  on = ctx;
  state = nextDuck(state, duck, ctx.currentTime);
  scheduleDuck(node.gain, state, ctx.currentTime);
}
