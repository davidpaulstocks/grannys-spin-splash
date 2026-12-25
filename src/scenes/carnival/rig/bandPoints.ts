import { muzzlePoint } from '../../show/rig/rigRules';
import type { Pt } from './bandArt';
import { finaleSeam } from '../finale/finaleSeam';
import { restPouch } from './frameRules';

/** How far behind the middle of its ties a taut band's pouch rests, px (the cage finale). */
const TAUT_BACK_PX = 14;

/** The picture a band is tied to: where it sits on screen and how it is turned and pushed back. */
export interface BandBody {
  pivot: Pt;
  width: number;
  height: number;
  rotation: number;
  push: number;
  muzzle: Pt;
}

/** The band's two ties on screen (from the picture's own fork points) and where its slack pouch hangs. */
export function bandPoints(f: { l: Pt; r: Pt }, b: BandBody) {
  const at = (q: Pt): Pt => muzzlePoint(b.pivot, b.width, b.height, q, b.rotation, b.push);
  const l = at(f.l);
  const r = at(f.r);
  const slack = restPouch(l, r, b.muzzle, b.rotation);
  if (!finaleSeam.taut) return { l, r, ...slack };
  // The cage finale: the pouch rests just behind the middle of the ties, the band straight and loaded.
  const back = { x: -Math.sin(b.rotation), y: Math.cos(b.rotation) };
  const mid = { x: (l.x + r.x) / 2, y: (l.y + r.y) / 2 };
  const rest = { x: mid.x + back.x * TAUT_BACK_PX, y: mid.y + back.y * TAUT_BACK_PX };
  return { l, r, ...slack, rest, restPx: TAUT_BACK_PX };
}
