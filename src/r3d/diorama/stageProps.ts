/** The hand-modelled props standing on the stage (bushes, a hedge, a bird bath, a wheelbarrow, stepping stones, a far tree line) as quads of the props atlas, with the soft shadow each leaves on the lawn. */

import { foregroundProps } from '../stage/foreground';
import { overlayPlace } from '../worlds/overlay';
import { AIR } from './diorama.data';
import { seenAt, standAt, type Stage, type Stand } from './dioramaRules';
import { PROP_BOXES, PROPS_SIZE } from './propsAtlas.data';
import { PROPS_TALL, PROPS_WIDE, type PropName } from './props.data';
import { Builder, WHITE, blob, hazeAt } from './stageBuilder';
import { KIND } from './stageMaterial';

/** A prop as it stands: its foot's middle and its real height. */
export interface PropStanding extends Stand {
  readonly prop: PropName;
  readonly flip: boolean;
  readonly lit: number;
  readonly sway: number;
}

/** A stepping stone lies on the lawn rather than standing. */
const isFlat = (p: PropName): boolean => p === 'stones';
/** The inset that keeps a neighbour's colour out of a prop's edge pixels. */
const INSET = 1;

export function propPlaces(s: Stage, full: boolean): PropStanding[] {
  return [
    ...(s.tall ? PROPS_TALL : PROPS_WIDE),
    ...(overlayPlace() === '' || overlayPlace() === 'garden' ? foregroundProps(s.tall, full) : []),
  ]
    .filter((p) => full || !p.extra)
    .map((p) => ({
      ...standAt(s, p),
      prop: p.prop,
      flip: !!p.flip,
      lit: p.lit ?? 1,
      sway: p.sway ?? 0,
    }));
}

/** One prop, standing (or lying) on the lawn. */
export function drawProp(b: Builder, s: Stage, p: PropStanding): void {
  const [bx, by, bw, bh] = PROP_BOXES[p.prop];
  const w = (p.h * bw) / bh;
  const u0 = (bx + INSET) / PROPS_SIZE.w;
  const u1 = (bx + bw - INSET) / PROPS_SIZE.w;
  const v0 = (by + INSET) / PROPS_SIZE.h;
  const v1 = (by + bh - INSET) / PROPS_SIZE.h;
  const l = p.flip ? u1 : u0;
  const r = p.flip ? u0 : u1;
  const haze = hazeAt(s, p.z / s.d);
  const rgb = [p.lit, p.lit, p.lit];
  const phase = (p.x * 0.013 + p.z * 0.007) % 6.283;
  if (isFlat(p.prop)) {
    const deep = w * 0.2;
    const q = (x: number, z: number, u: number, v: number): number =>
      b.point([p.x + x, s.floorY + 1, p.z + z], u, v, rgb, 1, KIND.prop, haze);
    b.quad(
      q(-w / 2, -deep, l, v0),
      q(w / 2, -deep, r, v0),
      q(w / 2, deep, r, v1),
      q(-w / 2, deep, l, v1),
    );
    return;
  }
  const q = (x: number, y: number, u: number, v: number, sway: number): number =>
    b.point([p.x + x, p.y + y, p.z], u, v, rgb, 1, KIND.prop, haze, sway, phase);
  b.quad(
    q(-w / 2, p.h, l, v0, p.sway),
    q(w / 2, p.h, r, v0, p.sway),
    q(w / 2, 0, r, v1, 0),
    q(-w / 2, 0, l, v1, 0),
  );
}

/** The soft dark under a prop. */
export function propShadow(b: Builder, s: Stage, p: PropStanding): void {
  if (isFlat(p.prop)) return;
  const [, , bw, bh] = PROP_BOXES[p.prop];
  const w = (p.h * bw) / bh;
  blob(
    b,
    [p.x + p.h * 0.04, s.floorY, p.z + p.h * 0.06],
    w * 0.46,
    Math.min(w * 0.12, p.h * 0.2),
    AIR.blob,
  );
}

/** The y that shows `seen` (a share of the half height above the middle) at depth share `z`, for the eye at rest. */
export function atSeen(s: Stage, seen: number, z: number): number {
  return s.eyeY + ((seen * s.height) / 2 - s.eyeY) / seenAt(z);
}

/** A flat of cloud across the sky: its look is the shader's, and it drifts with the time. */
export function cloud(
  b: Builder,
  s: Stage,
  seen: number,
  z: number,
  alpha: number,
  speed: number,
): void {
  const k = seenAt(z);
  const w = s.width / 2 / k + s.d * 0.3;
  const mid = atSeen(s, seen, z);
  const half = (s.height * 0.16) / k;
  const p = (x: number, y: number, u: number, v: number): number =>
    b.point([x, y, z * s.d], u, v, WHITE, alpha, KIND.cloud, 0, 0, speed * 1000);
  b.quad(
    p(-w, mid + half, 0, 0),
    p(w, mid + half, w / half / 2, 0),
    p(w, mid - half, w / half / 2, 1),
    p(-w, mid - half, 0, 1),
  );
}
