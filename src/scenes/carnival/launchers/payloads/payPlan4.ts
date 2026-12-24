/**
 * The launch plan of the phase-3 payloads (pure, unit-tested in `tests/unit/payPhase3.test.ts`), after
 * the earlier rounds': what the preview shows is what the bombs will do. A rain cloud: a ring as wide as
 * its column and a small cloud above; a pinball: its first two legs; a wave: a band across the screen at
 * the aimed height; a bola: a wide lane as wide as its bar; a freeze: a ring and a snowflake; a vortex: a
 * ring as wide as its reach and spiral arms.
 */

import { TOP_STRIP_PX } from '../../carnival.data';
import type { Pt } from '../launcherRules';
import type { LauncherSpec } from '../launcher.types';
import type { PlanParts } from './payPlan';
import type { PlanField } from './payPlan2';
import { pinballLegs } from './pinball';
import { cloudSpot } from './rain';

/** What the preview adds for a phase-3 payload. */
export type Phase3Marks =
  | { readonly kind: 'cloud'; readonly x: number; readonly y: number; readonly w: number }
  | { readonly kind: 'legs'; readonly points: readonly Pt[] }
  | {
      readonly kind: 'band';
      readonly y: number;
      readonly left: number;
      readonly right: number;
      readonly h: number;
    }
  | { readonly kind: 'flake'; readonly x: number; readonly y: number }
  | { readonly kind: 'spiral'; readonly x: number; readonly y: number; readonly r: number };

/** The phase-3 marks' kinds. */
const KINDS: readonly string[] = ['cloud', 'legs', 'band', 'flake', 'spiral'];

/** Whether preview marks `m` are a phase-3 payload's. */
export function isPhase3Mark(m: { readonly kind: string }): m is Phase3Marks {
  return KINDS.includes(m.kind);
}

/** Reshapes plan `lp` for a phase-3 launcher `spec` thrown from `origin` into `field`; null for any other. */
export function payPlan4<T extends PlanParts>(
  lp: T,
  spec: LauncherSpec,
  origin: Pt,
  field: PlanField,
): T | null {
  const area = spec.areaPx ?? 0;
  const at = lp.end;
  const top = field.top + TOP_STRIP_PX;
  if (spec.id === 'rain') {
    const c = cloudSpot(at, top);
    return { ...lp, endRadius: area / 2, marks: { kind: 'cloud', x: c.x, y: c.y, w: area } };
  }
  if (spec.id === 'pinball') {
    const box = { left: field.left, right: field.right, top, bottom: field.bottom ?? origin.y + 1 };
    return {
      ...lp,
      endRadius: 0,
      marks: { kind: 'legs', points: pinballLegs(origin, lp.plan.angle, box, 2) },
    };
  }
  if (spec.id === 'wave')
    return {
      ...lp,
      endRadius: 0,
      marks: { kind: 'band', y: at.y, left: field.left, right: field.right, h: area },
    };
  if (spec.id === 'bola')
    return { ...lp, marks: { kind: 'roller', from: origin, to: at, half: area / 2 } };
  if (spec.id === 'freeze')
    return { ...lp, endRadius: area, marks: { kind: 'flake', x: at.x, y: at.y } };
  if (spec.id === 'vortex')
    return { ...lp, endRadius: area, marks: { kind: 'spiral', x: at.x, y: at.y, r: area } };
  return null;
}
