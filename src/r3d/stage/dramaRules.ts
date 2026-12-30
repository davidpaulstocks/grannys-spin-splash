/** Pure rules of the stage's eye drama (unit-tested): springs that carry kicks, the charge's draw-in, the boss's framing, and the cap that keeps it all tame. */

import { arrivalRow } from '../../scenes/carnival/farvisible/farVisibleRules';
import { ARRIVE, DRAMA, LOOM } from './stage3d.data';

export interface Spring {
  x: number;
  v: number;
}

export type BossPhase = 'none' | 'intro' | 'fight' | 'after';

/** Seconds the boss's entrance is framed for. */
export const INTRO_S = 2.2;

const TAU = Math.PI * 2;
const SUBSTEP_MS = 4;

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
const smooth = (t: number): number => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};

/** One spring after `dtMs` (an underdamped oscillator toward 0; substepped so a long frame stays stable). */
export function stepSpring(s: Spring, hz: number, damp: number, dtMs: number): void {
  const w = TAU * hz;
  let left = clamp(dtMs, 0, 64);
  while (left > 0) {
    const h = Math.min(SUBSTEP_MS, left) / 1000;
    left -= SUBSTEP_MS;
    s.v += (-w * w * s.x - 2 * damp * w * s.v) * h;
    s.x += s.v * h;
  }
}

/** Gives a spring a push that carries it about `peak` away (positive or negative) before it comes back. */
export function kickSpring(s: Spring, peak: number, hz: number): void {
  s.v += peak * TAU * hz * 1.25;
}

/** Where the boss's framing wants the eye: a dolly and a height, shares of the eye's distance. */
export function bossFrame(phase: BossPhase, ageS: number): { dolly: number; y: number } {
  const b = DRAMA.boss;
  if (phase === 'none') return { dolly: 0, y: 0 };
  if (phase === 'fight') return b.fight;
  if (phase === 'after') return b.defeat;
  const t = smooth(ageS / INTRO_S);
  return {
    dolly: b.introFrom.dolly + (b.introTo.dolly - b.introFrom.dolly) * t,
    y: b.introFrom.y + (b.introTo.y - b.introFrom.y) * t,
  };
}

export interface DramaState {
  readonly dolly: Spring;
  readonly jx: Spring;
  readonly jy: Spring;
  charge: number;
  boss: { dolly: number; y: number };
}

export const newDrama = (): DramaState => ({
  dolly: { x: 0, v: 0 },
  jx: { x: 0, v: 0 },
  jy: { x: 0, v: 0 },
  charge: 0,
  boss: { dolly: 0, y: 0 },
});

export type KickName = keyof typeof DRAMA.kick;

/** A kick: the eye lunges `dolly` (a share, negative is in) and is shaken a little, to the side by `side` (-1 to 1) and up. */
export function kick(s: DramaState, name: KickName, strength = 1, side = 0): void {
  const peak = DRAMA.kick[name] * strength;
  kickSpring(s.dolly, -peak, DRAMA.spring.hz);
  const j = DRAMA.jolt[name as keyof typeof DRAMA.jolt] ?? 0;
  kickSpring(s.jx, j * strength * (side || (Math.random() < 0.5 ? -1 : 1)), DRAMA.shake.hz);
  kickSpring(s.jy, j * strength * 0.7, DRAMA.shake.hz);
}

export interface DramaInput {
  /** 0 to 1, the charge now. */
  readonly charge: number;
  /** What the rest of the stage's eye is doing already (shares). */
  readonly base: { readonly x: number; readonly y: number; readonly dolly: number };
  readonly phase: BossPhase;
  readonly bossAgeS: number;
  /** A weak device keeps the framing and leaves out the shake. */
  readonly shake: boolean;
}

export interface Drama {
  readonly x: number;
  readonly y: number;
  readonly dolly: number;
}

/** One frame: what to add to the eye's slide and dolly, kept inside the caps whatever `base` is. */
export function stepDrama(s: DramaState, i: DramaInput, dtMs: number): Drama {
  const k = 1 - Math.exp(-clamp(dtMs, 0, 64) / DRAMA.chargeTauMs);
  s.charge += (clamp(i.charge, 0, 1) - s.charge) * k;
  const bossK = 1 - Math.exp(-clamp(dtMs, 0, 64) / DRAMA.boss.tauMs);
  const want = bossFrame(i.phase, i.bossAgeS);
  s.boss.dolly += (want.dolly - s.boss.dolly) * bossK;
  s.boss.y += (want.y - s.boss.y) * bossK;
  stepSpring(s.dolly, DRAMA.spring.hz, DRAMA.spring.damp, dtMs);
  stepSpring(s.jx, DRAMA.shake.hz, DRAMA.shake.damp, dtMs);
  stepSpring(s.jy, DRAMA.shake.hz, DRAMA.shake.damp, dtMs);
  const gain = DRAMA.swayGain - 1 + DRAMA.swayGain * DRAMA.chargeSway * s.charge;
  const x = i.base.x * gain + (i.shake ? s.jx.x : 0);
  const y = i.base.y * gain - s.charge * DRAMA.chargeDown + s.boss.y + (i.shake ? s.jy.x : 0);
  const dolly = -s.charge * DRAMA.chargeIn + s.boss.dolly + s.dolly.x;
  return capDrama(i.base, { x, y, dolly });
}

/** `add` kept so that `base + add` stays inside the caps (a base already past a cap is left where it is). */
export function capDrama(
  base: { readonly x: number; readonly y: number; readonly dolly: number },
  add: Drama,
): Drama {
  return {
    x: clamp(base.x + add.x, -DRAMA.maxSlideX, DRAMA.maxSlideX) - base.x,
    y: clamp(base.y + add.y, -DRAMA.maxSlideY, DRAMA.maxSlideY) - base.y,
    dolly: clamp(base.dolly + add.dolly, DRAMA.maxDollyIn, DRAMA.maxDollyOut) - base.dolly,
  };
}

/** A creature's arrival: its size and see-through-ness as a share of full, and how far back it stands (shares of its own size), from its age. */
export function arrival(
  ageS: number,
  given: {
    readonly fromScale: number;
    readonly ms: number;
    readonly fromSolid: number;
    readonly back: number;
    readonly solidMs?: number;
  },
  overshoot: number,
): { scale: number; solid: number; back: number } {
  const row = arrivalRow(given, given === ARRIVE.boss);
  const t = clamp((ageS * 1000) / row.ms, 0, 1);
  if (t >= 1) return { scale: 1, solid: 1, back: 0 };
  // Ease-out with a little overshoot past full size, settling to 1.
  const u = t - 1;
  const out = 1 + (overshoot + 1) * u * u * u + overshoot * u * u;
  const grow = clamp(out, 0, 1.2);
  return {
    scale: row.fromScale + (1 - row.fromScale) * grow,
    solid:
      row.fromSolid +
      (1 - row.fromSolid) *
        smooth(row.solidMs ? clamp((ageS * 1000) / row.solidMs, 0, 1) : t * 1.4),
    back: row.back * (1 - smooth(t)),
  };
}

/** How much bigger a creature is drawn for diving at the player at `vy` px/s (downward is positive): 1 at rest, up to 1 + `LOOM.more`. */
export function loomOf(vy: number): number {
  return 1 + LOOM.more * smooth((vy - LOOM.from) / (LOOM.to - LOOM.from));
}
