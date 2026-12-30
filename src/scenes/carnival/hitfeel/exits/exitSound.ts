/** The two sounds of an exit nothing else makes: the squeak of wet rubber down glass, and air let out of a balloon. */

import { audioBus } from '../../../../audio/AudioBus';
import { view } from '../../../../utils/view';

const LEVEL = { squeak: 0.1, air: 0.075 } as const;

const panOf = (x: number): number =>
  Math.max(-1, Math.min(1, ((x - view.left) / view.width) * 2 - 1));

/** One voice on the game's sound bus: `notes` are its pitch (Hz) at seconds from now. */
function voice(
  x: number,
  type: OscillatorType,
  notes: readonly (readonly [number, number])[],
  level: number,
  wobble: number,
): void {
  const ctx = audioBus.context;
  const master = audioBus.master;
  const [first] = notes;
  const last = notes.at(-1);
  if (!ctx || !master || !audioBus.ready || ctx.state !== 'running' || !first || !last) return;
  const at = ctx.currentTime;
  const end = at + last[0];
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(first[1], at);
  for (const [s, hz] of notes.slice(1)) osc.frequency.exponentialRampToValueAtTime(hz, at + s);
  const shake = ctx.createOscillator();
  const depth = ctx.createGain();
  shake.frequency.value = wobble;
  depth.gain.value = first[1] * 0.07;
  shake.connect(depth).connect(osc.frequency);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, at);
  env.gain.linearRampToValueAtTime(level, at + 0.012);
  env.gain.setValueAtTime(level * 0.8, Math.max(at + 0.012, end - 0.08));
  env.gain.exponentialRampToValueAtTime(0.0001, end);
  const pan = ctx.createStereoPanner();
  pan.pan.value = panOf(x);
  osc.connect(env).connect(pan).connect(master);
  for (const o of [osc, shake]) {
    o.start(at);
    o.stop(end + 0.03);
  }
  osc.onended = () => pan.disconnect();
}

/** Something wet slides down the glass for `seconds`. */
export function squeak(x: number, seconds: number): void {
  voice(
    x,
    'triangle',
    [
      [0, 620],
      [0.07, 1250],
      [seconds, 780],
    ],
    LEVEL.squeak,
    31,
  );
}

/** A balloon let go: a rasp that climbs as it empties. */
export function letGo(x: number, seconds: number): void {
  voice(
    x,
    'sawtooth',
    [
      [0, 190],
      [seconds * 0.6, 260],
      [seconds, 520],
    ],
    LEVEL.air,
    43,
  );
}
