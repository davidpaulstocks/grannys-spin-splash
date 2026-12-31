/** The moment's sounds in the game, through the shared audio bus (so mute and the ads' fade cover them). Silent until the browser lets sound start. */

import { audioBus } from '../../../audio/AudioBus';
import { adIsRunning } from '../../../systems/AdManager';
import { buildNyah, buildShutter, buildStamp, buildTick, buildWhoosh } from './winSynth';

const BUS = 'win';

function env(): { ctx: AudioContext; dest: AudioNode } | null {
  if (!audioBus.ready || adIsRunning()) return null;
  const ctx = audioBus.context;
  const dest = audioBus.bus(BUS);
  // A context the browser still holds would keep every note and play them all at once.
  return ctx && dest && ctx.state === 'running' ? { ctx, dest } : null;
}

export const winSound = {
  shutter(): void {
    const e = env();
    if (e) buildShutter(e.ctx, e.dest, e.ctx.currentTime + 0.01);
  },
  stamp(): void {
    const e = env();
    if (!e) return;
    buildStamp(e.ctx, e.dest, e.ctx.currentTime + 0.01);
    buildTick(e.ctx, e.dest, e.ctx.currentTime + 0.09);
  },
  whoosh(ms: number): void {
    const e = env();
    if (e) buildWhoosh(e.ctx, e.dest, e.ctx.currentTime + 0.01, ms / 1000);
  },
  nyah(): void {
    const e = env();
    if (e) buildNyah(e.ctx, e.dest, e.ctx.currentTime + 0.02);
  },
};
