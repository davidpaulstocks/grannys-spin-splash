/** The view's own moves (pure, unit-tested): it leans and rolls a little toward the aim and draws back on a charge. */

import { CAM } from './r3d.data';

export interface CamState {
  /** How far the view's middle has moved, px. */
  readonly x: number;
  readonly y: number;
  /** Turn, radians (clockwise on screen). */
  readonly roll: number;
  /** The eye's extra distance as a share: the play plane is pinned, so only nearer things shrink. */
  readonly dolly: number;
}

export interface CamInput {
  /** The aim from the middle to the edges, -1 to 1 each way; null when nothing is aiming (a lifted finger). */
  readonly aim: { readonly x: number; readonly y: number } | null;
  /** 0 to 1. */
  readonly charge: number;
  /** A press is down: the lean and the roll stay exactly as they are, so the finger's points stay true. */
  readonly held: boolean;
  /** Spare backdrop beside the view, px: with none the view does not lean, or its edge would show. */
  readonly spare: number;
}

export const STILL: CamState = { x: 0, y: 0, roll: 0, dolly: 0 };

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

/** The share of the way covered in `dtMs` by something that closes on its goal with time constant `tauMs`. */
const ease = (dtMs: number, tauMs: number): number => 1 - Math.exp(-Math.max(0, dtMs) / tauMs);

/** The camera after `dtMs` more. */
export function stepCam(s: CamState, i: CamInput, dtMs: number): CamState {
  const charge = clamp(Number.isFinite(i.charge) ? i.charge : 0, 0, 1);
  const goal = CAM.pullBack * charge;
  const k = ease(dtMs, goal > s.dolly ? CAM.pullInTauMs : CAM.settleTauMs);
  const dolly = s.dolly + (goal - s.dolly) * k;
  if (i.held) return { ...s, dolly };
  const room = clamp(i.spare / CAM.roomPx, 0, 1);
  const ax = i.aim ? clamp(i.aim.x, -1, 1) * room : 0;
  const ay = i.aim ? clamp(i.aim.y, -1, 1) * room : 0;
  // The lean is a disc, so a corner is no farther than an edge.
  const len = Math.max(1, Math.hypot(ax, ay));
  const e = ease(dtMs, CAM.swayTauMs);
  const roll = ((ax * CAM.rollDeg) / 180) * Math.PI;
  return {
    x: s.x + ((ax / len) * CAM.swayPx - s.x) * e,
    y: s.y + ((ay / len) * CAM.swayPx - s.y) * e,
    roll: s.roll + (roll - s.roll) * e,
    dolly,
  };
}
