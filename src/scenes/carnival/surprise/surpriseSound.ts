/**
 * The surprises' sounds. The conga's beat and the leader's "tada" are played by the place's own band (its
 * palette's drum and pluck, in the band's key, quantised to its beat, kept low); the rest are small sine
 * and noise voices through the shared audio bus (no download): a pop's "boing", the cue's rumble and
 * party horn, the giants' sparkly chime and the rainbow's gentle closing chord. Silent before sound may
 * start.
 */

import { audioBus } from '../../../audio/AudioBus';
import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { resolvePalette } from '../../../audio/orchestra/palette';
import type { Live } from '../../../audio/orchestra/OrchestraCore';
import type { PaletteRole } from '../../../audio/orchestra/score.types';
import { comboRun, finishStinger } from '../feel/feelSong';
import { homeRun } from '../feel/feelRules';
import { CONGA } from './surprise.data';

const BUS = 'setpiece';
const BELLS = [1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349.3, 2637];

function env(): { ctx: AudioContext; dest: AudioNode } | null {
  if (!audioBus.ready) return null;
  const ctx = audioBus.context;
  const dest = audioBus.bus(BUS);
  return ctx && dest ? { ctx, dest } : null;
}

/** One voice: an oscillator of `type` sliding from `f0` to `f1` Hz, `at` s from now, `len` s, peak `gain`. */
function voice(
  type: OscillatorType,
  f0: number,
  f1: number,
  at: number,
  len: number,
  gain: number,
  lowpass = 0,
): void {
  const e = env();
  if (!e) return;
  const { ctx, dest } = e;
  const t = ctx.currentTime + at;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0005, t + len);
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len * 0.9);
  if (lowpass > 0) {
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = lowpass;
    o.connect(f).connect(g);
  } else o.connect(g);
  g.connect(dest);
  o.start(t);
  o.stop(t + len + 0.05);
}

const bell = (hz: number, at: number, gain: number): void => {
  voice('sine', hz, hz, at, 0.55, gain);
  voice('sine', hz * 2.76, hz * 2.76, at, 0.3, gain * 0.25);
};

/** `role` of the live band's palette plays MIDI `midi` at audio time `time`. */
function play(
  live: Live,
  role: PaletteRole,
  step: number,
  time: number,
  midi: number,
  gain: number,
): void {
  const palette = resolvePalette(live.conductor.score);
  live.conductor.stinger(live.ctx, live.graph, palette.instruments[role], step, time, {
    gain,
    midi: midi + palette.shift(role),
  });
}

/** Which note of the home chord each eighth of the conga bar plays, and which eighths are accented ("da da da da da da da KICK"). */
const CONGA_LINE = [0, 2, 3, 2, 0, 2, 1, 3] as const;
const CONGA_ACCENT = [false, false, false, false, false, false, true, true] as const;

/** One bar of the conga beat on the band's drum and pluck, starting on the next beat. */
export function congaBar(): void {
  audioOrchestra.cue((live, at) => {
    const beat = live.conductor.metre.beatSeconds;
    const run = homeRun(live.conductor.score.tonic, live.conductor.score.mode, 4, 50);
    CONGA_LINE.forEach((n, k) => {
      const t = at.time + (k * beat) / 2;
      const loud = CONGA_ACCENT[k] ? 1.5 : 1;
      play(live, 'pluck', at.step, t, run[n] ?? run[0] ?? 50, CONGA.musicGain * 0.7 * loud);
      if (k % 2 === 0 || CONGA_ACCENT[k])
        play(live, 'thump', at.step, t, 36, CONGA.musicGain * 0.8 * loud);
    });
  }, live0StepsPerBeat());
}

function live0StepsPerBeat(): number {
  return audioOrchestra.activeScore().stepsPerBeat ?? 4;
}

/** A conga member popped: a springy "boing". */
export function congaPop(): void {
  voice('sine', 720, 190, 0, 0.22, 0.09);
  voice('triangle', 1440, 380, 0, 0.12, 0.03);
}

/** The line cheers: a quick climb on the band's chime and a little toot. */
export function congaCheer(): void {
  comboRun(4, 0.3);
  voice('sawtooth', 523, 620, 0.05, 0.16, 0.025, 1800);
}

/** The leader's big explosion: a boom, then the band's rising stinger and a run of bells ("tada"). */
export function congaTada(): void {
  voice('sine', 140, 40, 0, 0.5, 0.16);
  finishStinger();
  BELLS.forEach((hz, k) => bell(hz, 0.12 + k * 0.04, 0.05));
}

/** The cue starts: a soft low rumble and a tiny party horn (conga) or a rising shimmer (rainbow). */
export function cueStart(kind: 'conga' | 'rainbow'): void {
  if (kind === 'conga') {
    voice('sine', 62, 58, 0, 0.7, 0.07);
    voice('sawtooth', 392, 440, 0.12, 0.22, 0.03, 1600);
    voice('sawtooth', 440, 494, 0.36, 0.3, 0.03, 1600);
  } else {
    voice('sine', 70, 66, 0, 0.6, 0.05);
    [0, 2, 4].forEach((k, i) => bell(BELLS[k] ?? 1046.5, 0.1 + i * 0.12, 0.03));
  }
}

/** The cue's ring is full: a soft pop. */
export function cueDone(): void {
  voice('sine', 520, 880, 0, 0.14, 0.05);
}

/** A giant appears: a sparkly chime (`r` 0 to 1 picks the notes). */
export function giantChime(r: number): void {
  const i = Math.floor(r * (BELLS.length - 3));
  for (let k = 0; k < 3; k++) bell(BELLS[i + k] ?? 2093, k * 0.07, 0.035);
}

/** A giant popped: bells and the band's chime. */
export function giantPop(): void {
  congaPop();
  comboRun(3, 0.32);
  [3, 5, 7].forEach((k, i) => bell(BELLS[k] ?? 2093, 0.04 + i * 0.05, 0.05));
}

/** The rainbow fades: a gentle falling chord. */
export function rainbowEnd(): void {
  comboRun(3, 0.25);
  [4, 2, 0].forEach((k, i) => bell(BELLS[k] ?? 1046.5, i * 0.14, 0.03));
}

/** A big surprise swoops in: a falling whoosh and a low thump as it lands. */
export function bigWhoosh(): void {
  voice('sawtooth', 900, 120, 0, 0.45, 0.05, 1400);
  voice('sine', 120, 50, 0.3, 0.3, 0.1);
}

/** A splash lands on a big surprise: a fat "boing". */
export function bigBoing(): void {
  voice('sine', 300, 110, 0, 0.2, 0.11);
  voice('triangle', 600, 220, 0, 0.12, 0.04);
}
