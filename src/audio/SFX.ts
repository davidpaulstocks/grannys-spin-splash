/**
 * The few one-shot effects that are deliberately *not* voiced by the
 * orchestra: mechanical or menu sounds that should stay outside the music.
 * Everything a player does to the wall — hits, level-ups, combos, pickups —
 * is answered by the orchestra itself (`AudioOrchestra.accent`) and by
 * `WaterSound`, so feedback is part of the score rather than a beep over it.
 *
 * Synthesised in Web Audio, so none of this costs a download.
 */

import { audioBus } from './AudioBus';
import { stopSafely } from './safeTime';

/** Every one-shot ramps in over this long — see playHit's note on step discontinuities. */
const SFX_ATTACK_SECONDS = 0.006;

/**
 * The one primitive every SFX below is built from: a decaying tone
 * starting at `startFreq`, optionally sweeping to `endFreq`, scheduled at
 * `startTime` on the shared audio clock (so a single SFX call can
 * schedule several staggered notes without re-deriving `currentTime`
 * itself, e.g. playUpgrade's chord or playFrenzy's fanfare run).
 */
function scheduleTone(
  startTime: number,
  type: OscillatorType,
  startFreq: number,
  durationSeconds: number,
  volume: number,
  endFreq: number | null = null,
): void {
  const ctx = audioBus.context;
  const master = audioBus.master;
  if (!ctx || !master) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, startTime);
  if (endFreq)
    osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + durationSeconds * 0.8);
  // Short attack rather than a step to full volume: `setValueAtTime` is a
  // discontinuity, i.e. an audible click on every one-shot in the game.
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + SFX_ATTACK_SECONDS);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + durationSeconds);
  osc.connect(gain);
  gain.connect(master);
  osc.start(startTime);
  stopSafely(osc, startTime, startTime + durationSeconds + 0.02);
}

/** Plays a single tone right now — the common case, one note, no staggering. */
function playTone(
  type: OscillatorType,
  startFreq: number,
  durationSeconds: number,
  volume: number,
  endFreq: number | null = null,
): void {
  if (!audioBus.ready) return;
  audioBus.resume();
  const ctx = audioBus.context;
  if (!ctx) return;
  scheduleTone(ctx.currentTime, type, startFreq, durationSeconds, volume, endFreq);
}

/**
 * Plays a sequence of notes, each `stepSeconds` after the last, starting
 * now — the shape behind playUpgrade's chord, playRefill/playFrenzy's
 * runs, and playPump's double-click.
 */
function playSequence(
  notes: readonly { readonly freq: number; readonly type?: OscillatorType }[],
  stepSeconds: number,
  durationSeconds: number,
  volume: number,
  endFreqFor?: (freq: number) => number,
): void {
  if (!audioBus.ready) return;
  audioBus.resume();
  const ctx = audioBus.context;
  if (!ctx) return;
  const t0 = ctx.currentTime;
  notes.forEach(({ freq, type = 'sine' }, i) => {
    scheduleTone(
      t0 + i * stepSeconds,
      type,
      freq,
      durationSeconds,
      volume,
      endFreqFor?.(freq) ?? null,
    );
  });
}

/** Results-screen flourish as the rank is revealed — a short ascending chord, one extra note per tier. */
export function playUpgrade(stateOrdinal: number): void {
  const roots = [0, 330, 523, 784];
  const root = roots[stateOrdinal] ?? 440;
  const multipliers = [1, 1.26, 1.5, 2].slice(0, stateOrdinal + 1);
  playSequence(
    multipliers.map((m) => ({ freq: root * m })),
    0.075,
    0.45,
    0.17,
  );
}

/** Water tank hits empty and starts its pump-refill wait — two quick low clicks. */
export function playPump(): void {
  playSequence(
    [
      { freq: 180, type: 'square' },
      { freq: 180, type: 'square' },
    ],
    0.14,
    0.11,
    0.22,
    () => 55,
  );
}

/** Whirligig deflects a hit instead of landing it — a short muted thud. */
export function playDeflect(): void {
  playTone('sine', 300, 0.15, 0.1, 180);
}

/** Results-screen score count-up tick. */
export function playTick(urgent: boolean): void {
  playTone('sine', urgent ? 880 : 660, urgent ? 0.12 : 0.07, 0.1);
}

/** The sling's band creaks as it is drawn: `step` 1 upward, each a little higher (a quiet, short tick). */
export function playSlingCreak(step: number): void {
  const f = 190 * Math.pow(2, Math.max(0, step) / 7);
  playTone('triangle', f, 0.06, 0.05, f * 1.12);
}

/** The pull is full: two quick rising notes. */
export function playSlingReady(): void {
  playSequence([{ freq: 784 }, { freq: 1175 }], 0.07, 0.09, 0.06);
}

/** The band lets go: a falling twang, louder for a harder pull (`power` 0 to 1). */
export function playSlingTwang(power: number): void {
  const p = Math.max(0, Math.min(1, power));
  playTone('triangle', 300 + 160 * p, 0.2, 0.07 + 0.07 * p, 80);
  playTone('sine', 620 + 200 * p, 0.09, 0.04, 240);
}

/** A strong (pulled) hit on the boss: a bright ping, higher and longer for a PERFECT (`strength` 0 to 1). */
export function playShotPing(strength: number): void {
  const s = Math.max(0, Math.min(1, strength));
  playTone('sine', 1320 + 440 * s, 0.22 + 0.12 * s, 0.07 + 0.04 * s);
  playTone('triangle', 1980 + 660 * s, 0.12, 0.03);
}

/** A quick lob landing on the boss: a soft, dull thud. */
export function playLobThud(): void {
  playTone('sine', 170, 0.12, 0.08, 90);
}

/** A quick lob on the boss's guard: a small metal tink. */
export function playGuardTink(): void {
  playTone('square', 2400, 0.05, 0.025, 1900);
  playTone('sine', 3600, 0.08, 0.02);
}

/** The boss winds up a big attack: a whoosh rising over `seconds`. */
export function playRisingWhoosh(seconds: number): void {
  playTone('sawtooth', 140, seconds, 0.035, 620);
  playTone('triangle', 280, seconds, 0.03, 1240);
}

/** A big attack is stopped by a counter: a heavy bonk with a bright top. */
export function playCounter(): void {
  playTone('sine', 220, 0.3, 0.12, 90);
  playTone('triangle', 1760, 0.25, 0.05);
}
