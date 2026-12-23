/** The moment's sounds in the game, through the shared audio bus (so mute and the ads' fade cover them). Silent until the browser lets sound start. */

import { audioBus } from '../../../audio/AudioBus';
import { buildNyah, buildShutter, buildStamp, buildTick, buildWhoosh } from './winSynth';

const BUS = 'win';

function env(): { ctx: AudioContext; dest: AudioNode } | null {
  if (!audioBus.ready) return null;
  const ctx = audioBus.context;
  const dest = audioBus.bus(BUS);
  return ctx && dest ? { ctx, dest } : null;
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
