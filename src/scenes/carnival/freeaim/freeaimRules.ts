/** Free aim as pure rules (no Phaser, unit-tested): the switch, the smooth pull toward a creature and the finger's reach. */

import { view } from '../../../utils/view';
import { featureOn } from '../../../systems/featureSwitch';
import {
  AIM_OPTION,
  FIXES_ON,
  FIXES_PARAM,
  FORGIVING_WIDEN,
  FREEAIM,
  FREEAIM_ON,
  FREEAIM_PARAM,
  REACH,
  SKY_TOP_MARGIN_PX,
  type InputKind,
  type PullShape,
} from './freeaim.data';

/** Whether the soft-aim rules (options b and c) replace today's assist. */
export const freeAimOn = (): boolean => AIM_OPTION !== 'a' && featureOn(FREEAIM_PARAM, FREEAIM_ON);

/** Whether the bug fixes (reach, one arc a throw, slow-mo only on a hit) are on, whichever aim option plays. */
export const fixesOn = (): boolean => featureOn(FIXES_PARAM, FIXES_ON);

/** Which input is aiming: a stick scheme, a finger, or a mouse. */
export function kindOf(touch: boolean, stick: boolean): InputKind {
  return stick ? 'stick' : touch ? 'finger' : 'mouse';
}

/** The live input (set by `attachFreeAim`; a mouse until then). */
export const inputNow: { touch: () => boolean; stick: () => boolean } = {
  touch: () => false,
  stick: () => false,
};
export const kindNow = (): InputKind => kindOf(inputNow.touch(), inputNow.stick());

const smooth = (t: number): number => {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
};

/**
 * How hard a creature `gap` px outside the aim pulls it onto its centre, 0 to `wmax`: full inside the core, then a smooth fall to
 * nothing. `held` keeps the core a little wider for a creature already locked (no flicker), `widen` and `scale` widen the whole
 * capture (the first shots) or weaken it (a run that has gone on). It never exceeds `wmax` (< 1), so moving the aim always moves
 * the landing: its slope is never zero.
 */
export function pullWeight(gap: number, s: PullShape, held = false, widen = 1, scale = 1): number {
  if (s.wmax <= 0 || s.fade <= 0) return 0;
  const core = (s.core + (held ? s.keep : 0)) * widen;
  const fade = s.fade * widen;
  const w = gap <= core ? 1 : 1 - smooth((gap - core) / fade);
  return s.wmax * Math.max(0, Math.min(1, scale)) * w;
}

/** `at` drawn toward `centre` by the weight of a creature `gap` px outside it. */
export function drawnToward(
  at: { x: number; y: number },
  centre: { x: number; y: number },
  weight: number,
): { x: number; y: number } {
  return { x: at.x + (centre.x - at.x) * weight, y: at.y + (centre.y - at.y) * weight };
}

/** The finger's widen for the forgiving first shots. */
export const widenFor = (forgiving: boolean, kind: InputKind): number =>
  forgiving && kind === 'finger' ? FORGIVING_WIDEN : 1;

/** Snap pad (px past a body) for a creature `held` or not, `old` with the switch off. */
export function snapPadFor(held: boolean, old: number, kind: InputKind = kindNow()): number {
  if (!freeAimOn()) return old;
  const n = FREEAIM[kind];
  return n.snapPad + (held ? n.snapKeep : 0);
}

/**
 * A finger's full pull where it has `room` px under the press: the share of the room that reaches full power at the glass's foot,
 * never under a flick's floor; `asked` (the unrestricted full pull) when the room is plenty.
 */
export function fingerFullPull(room: number, side: number, asked: number): number {
  if (room >= asked) return asked;
  return Math.min(asked, Math.max(room * REACH.fullOfRoom, side * REACH.minFullFrac));
}

/**
 * How far along `angle` the highest creature on the field is (never past the screen's top), so a full pull in that direction can
 * physically reach a flier above the fence: the pull alone sets how far it goes, nothing is steered to the creature. Undefined when
 * free aim is off, the angle does not climb, or nothing is up there.
 */
export function skyCeiling(
  origin: { x: number; y: number },
  angle: number,
  entries: readonly { readonly t: { readonly y: number; readonly fixed?: boolean } }[],
  top: number = view.top,
): number | undefined {
  if (!fixesOn()) return undefined;
  const climb = Math.sin(angle);
  if (climb >= -0.05) return undefined;
  let high = Infinity;
  for (const e of entries) if (!e.t.fixed) high = Math.min(high, e.t.y);
  if (!Number.isFinite(high)) return undefined;
  const y = Math.max(top + SKY_TOP_MARGIN_PX, high);
  return Math.max(0, (y - origin.y) / climb);
}
