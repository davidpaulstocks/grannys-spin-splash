import { muzzlePoint } from '../../show/rig/rigRules';
import type { Pt } from './bandArt';
import { restPouch } from './frameRules';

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
  return { l, r, ...restPouch(l, r, b.muzzle, b.rotation) };
}
