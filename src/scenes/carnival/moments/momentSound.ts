/**
 * The moments' sounds. Bells and runs are the place's own band's chime, in its key (`feel/feelSong.ts`);
 * the rest are small synthesised voices through the shared audio bus (no download): the padlock's leap and
 * spring, the boom under a big hit, the rainbow's rush of water, the runner's squeak, a firework's pop.
 * Silent before sound may start.
 */

import { audioBus } from '../../../audio/AudioBus';
import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { STINGER_TRIM } from '../../../audio/garden/garden.data';
import { gardenSound } from '../../../audio/garden/gardenSound';
import { waterSound } from '../../../audio/WaterSound';
import { comboRun, finishStinger } from '../feel/feelSong';

const BUS = 'setpiece';
/** Where a moment's synth plays: the Garden's limiter when its sound is on, else the set-piece bus. */
const outFor = (): AudioNode | null => gardenSound.momentOut() ?? audioBus.bus(BUS);
/** The big ones dip the garden's ambience while they play. */
const big = (): void => gardenSound.duck();

function tone(
  type: OscillatorType,
  f0: number,
  f1: number,
  at: number,
  len: number,
  gain: number,
): void {
  if (!audioBus.ready) return;
  const ctx = audioBus.context;
  const dest = outFor();
  if (!ctx || !dest || !gardenSound.admitVoice(len + at)) return;
  const t = ctx.currentTime + at;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0005, t + len);
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len * 0.9);
  o.connect(g).connect(dest);
  o.start(t);
  o.stop(t + len + 0.05);
}

/** Water rushing by: noise through a band that slides up and back, `len` s. */
function rush(len: number, gain: number): void {
  if (!audioBus.ready) return;
  const ctx = audioBus.context;
  const dest = outFor();
  if (!ctx || !dest || !gardenSound.admitVoice(len)) return;
  const n = Math.floor(ctx.sampleRate * len);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 0.8;
  const t = ctx.currentTime;
  f.frequency.setValueAtTime(420, t);
  f.frequency.exponentialRampToValueAtTime(2600, t + len * 0.55);
  f.frequency.exponentialRampToValueAtTime(700, t + len);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + len * 0.3);
  g.gain.linearRampToValueAtTime(0, t + len);
  src.connect(f).connect(g).connect(dest);
  src.start(t);
}

export const momentSound = {
  /** The band's chime climbs its home chord: `notes` of it. */
  bells: (notes: number, gain: number): void => comboRun(notes, gain),
  /** A soft low boom under a big hit. */
  boom: (gain = 0.16): void => {
    big();
    tone('sine', 150, 42, 0, 0.42, gain * STINGER_TRIM.boom);
  },
  firstPop(): void {
    tone('sine', 190, 60, 0, 0.3, 0.16);
    waterSound.impact('metal', 0, 0.35);
  },
  rainbow(notes: number): void {
    big();
    rush(0.95, 0.12 * STINGER_TRIM.rainbow);
    finishStinger();
    comboRun(notes, 0.34);
  },
  lockFly: (): void => tone('triangle', 260, 980, 0, 0.3, 0.06),
  lockStrain(): void {
    for (let i = 0; i < 4; i++) tone('square', 300 + i * 60, 260, i * 0.05, 0.05, 0.02);
  },
  lockSpring(notes: number, gain: number): void {
    big();
    waterSound.impact('metal', 0, 1);
    tone('sine', 150, 40, 0, 0.5, 0.18 * STINGER_TRIM.lockSpring);
    tone('triangle', 620, 1500, 0.02, 0.14, 0.06);
    audioOrchestra.guestNote('crash', null, 0.3);
    comboRun(notes, gain);
  },
  /** The runner's squeak as it is splashed (`n` 0 to 2: higher each time). */
  squeak: (n: number): void => tone('sine', 620 + n * 160, 1180 + n * 220, 0, 0.13, 0.08),
  patter: (): void => tone('sine', 300, 210, 0, 0.05, 0.03),
  chestRattle(): void {
    for (let i = 0; i < 5; i++) tone('triangle', 210 + (i % 2) * 70, 160, i * 0.06, 0.06, 0.06);
  },
  jackpot(): void {
    big();
    tone('sine', 140, 40, 0, 0.55, 0.18 * STINGER_TRIM.jackpot);
    audioOrchestra.guestNote('crash', null, 0.34);
    finishStinger();
    comboRun(6, 0.38);
  },
  landing(): void {
    big();
    tone('sine', 110, 34, 0, 0.6, 0.22 * STINGER_TRIM.landing);
    audioOrchestra.guestNote('bass_drum', null, 0.5);
  },
  firework(r: number): void {
    tone('sine', 180 + r * 60, 60, 0, 0.18, 0.05);
    comboRun(1 + Math.floor(r * 2.99), 0.16);
  },
};
