/**
 * The unlock moment's sounds in the game, through their own bus on the shared audio bus (so mute and
 * the ads' fade cover them), tuned to the chord the band is playing (G major with no band). Silent
 * until the browser lets sound start.
 */

import { audioBus } from '../../../audio/AudioBus';
import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { chimeNotes, midiHz, tadaNotes } from './unlockRules';
import { buildBoom, buildChime, buildCue, buildRiser, buildTada, buildWhoosh } from './unlockSynth';

const BUS = 'unlock';
const LEAD_S = 0.01;

/**
 * Where the moment's sounds go and when they start: the unlock bus, a moment from now. Null while sound
 * is off, muted or not yet allowed (a suspended context would hold every note and play them at once).
 */
export function soundEnv(): { ctx: AudioContext; dest: AudioNode; t: number } | null {
  if (!audioBus.ready) return null;
  const ctx = audioBus.context;
  const dest = audioBus.bus(BUS);
  return ctx && dest && ctx.state === 'running' ? { ctx, dest, t: ctx.currentTime + LEAD_S } : null;
}

function chord(): number[] {
  return audioOrchestra.currentChordPitches();
}

let stopRiser: (() => void) | null = null;

export const unlockSound = {
  /** The bar crosses 90%. */
  cue(): void {
    const e = soundEnv();
    if (e) buildCue(e.ctx, e.dest, e.t, tadaNotes(chord()).map(midiHz));
  },
  /** READY begins: the riser, until `riserStop`. */
  riserStart(): void {
    unlockSound.riserStop();
    const e = soundEnv();
    if (e) stopRiser = buildRiser(e.ctx, e.dest, e.t, midiHz(tadaNotes(chord())[0]));
  },
  riserStop(): void {
    stopRiser?.();
    stopRiser = null;
  },
  /** OPEN. */
  chime(rank: number, shimmer: boolean, tail: boolean): void {
    unlockSound.riserStop();
    const e = soundEnv();
    if (e) buildChime(e.ctx, e.dest, e.t, chimeNotes(chord(), rank).map(midiHz), shimmer, tail);
  },
  /** CATCH. */
  tada(boom: boolean, cymbal: boolean): void {
    const e = soundEnv();
    const [a, b] = tadaNotes(chord());
    if (e) buildTada(e.ctx, e.dest, e.t, [midiHz(a), midiHz(b)], boom, cymbal);
  },
  whoosh(): void {
    const e = soundEnv();
    if (e) buildWhoosh(e.ctx, e.dest, e.t);
  },
  boom(): void {
    const e = soundEnv();
    if (e) buildBoom(e.ctx, e.dest, e.t);
  },
};
