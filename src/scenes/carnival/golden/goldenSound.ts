/**
 * The golden creature's sounds, made of sine bells through the shared audio bus (no download): a high
 * tinkle while it flies, a bright run of bells when it pops; the frenzy's start and end are the band's
 * own stinger and chime run (`feelSong`), so they sit in the place's key.
 */

import { audioBus } from '../../../audio/AudioBus';
import { comboRun, finishStinger } from '../feel/feelSong';

const BUS = 'setpiece';
/** A major pentatonic two octaves up (C6 and above), Hz. */
const BELLS = [1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349.3, 2637];

function env(): { ctx: AudioContext; dest: AudioNode } | null {
  if (!audioBus.ready) return null;
  const ctx = audioBus.context;
  const dest = audioBus.bus(BUS);
  return ctx && dest ? { ctx, dest } : null;
}

/** One bell at `hz`, `at` seconds from now, at level `gain`. */
function bell(hz: number, at: number, gain: number): void {
  const e = env();
  if (!e) return;
  const { ctx, dest } = e;
  const t = ctx.currentTime + at;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0005, t + 0.55);
  g.connect(dest);
  for (const [mul, share] of [
    [1, 1],
    [2.76, 0.28],
  ] as const) {
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(hz * mul, t);
    const og = ctx.createGain();
    og.gain.value = share;
    o.connect(og).connect(g);
    o.start(t);
    o.stop(t + 0.6);
  }
}

/** A tinkle of three quick bells as it flies (`r` a number 0 to 1 picks them). */
export function goldenTinkle(r: number): void {
  const i = Math.floor(r * (BELLS.length - 3));
  for (let k = 0; k < 3; k++) bell(BELLS[i + k] ?? 2093, k * 0.055, 0.05 - k * 0.01);
}

/** It popped: a bright run of bells up the scale, then the band's stinger into GOLDEN FRENZY. */
export function goldenPopSound(): void {
  BELLS.forEach((hz, k) => bell(hz, k * 0.035, 0.07));
  finishStinger();
}

/** The frenzy is over: a soft falling chime from the band. */
export function frenzyEndSound(): void {
  comboRun(3, 0.35);
  for (let k = 0; k < 3; k++) bell(BELLS[5 - k] ?? 1568, k * 0.09, 0.035);
}
