/**
 * How the villain looks through his warning (pure, unit-tested): the drop, the sneer and the threat,
 * the fling's swing, the retreat with its look back, the flinch and glare of a splash, and what hangs
 * around him (his shadow, the menacing sky, his name plate). He is never spun, tipped over or faded out.
 */

import { GLARE_MS, POSE, SUNSET } from './coldOpen.data';
import { beatOf, beatStarts, type OpenLook, type OpenState } from './coldOpenRules';

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const easeIn = (k: number): number => k * k;
const easeInOut = (k: number): number => k * k * (3 - 2 * k);

export interface VillainPose {
  /** Shares of the view (x from its left, y from its top), and a bob in px on top. */
  x: number;
  y: number;
  bobPx: number;
  rot: number;
  scale: number;
  /** 0 once he is off the stage. */
  alpha: number;
  look: OpenLook;
}

/** His pose at the state: the drop, the sneer and the threat, the fling's swing, the retreat with its look back. */
export function villainPose(s: OpenState): VillainPose {
  const t = s.times;
  const b = beatStarts(t);
  const beat = beatOf(s);
  let pose: VillainPose = { ...POSE.hold, bobPx: 0, rot: 0, scale: 1, alpha: 1, look: 'idle' };
  if (beat === 'arrive') {
    const k = clamp01(s.ms / t.arriveMs);
    const e = 1 - Math.pow(1 - k, 3);
    pose.x = lerp(POSE.start.x, POSE.hold.x, e);
    pose.y = lerp(POSE.start.y, POSE.hold.y, e);
  } else if (beat === 'menace') {
    const at = s.ms - b.menace;
    const k = clamp01(at / t.menaceMs);
    // The laugh settles before the fling, so the next beat starts from a still pose.
    const laugh =
      Math.sin((at / 1000) * POSE.bobPerS * Math.PI * 2) * clamp01((1 - k) / POSE.settleShare);
    pose.bobPx = laugh * POSE.bobPx;
    pose.rot = POSE.laughRad * laugh;
    if (k >= POSE.sneerShare) {
      pose.look = 'menace';
      pose.scale = 1 + POSE.lunge * lungeK((k - POSE.sneerShare) / (1 - POSE.sneerShare));
    }
  } else if (beat === 'fling') {
    const k = clamp01((s.ms - b.fling) / t.flingMs);
    pose.rot = -POSE.flingRad * Math.sin(k * Math.PI);
  } else if (beat === 'retreat') {
    pose = retreatPose(clamp01((s.ms - b.retreat) / t.retreatMs));
  } else {
    pose = { ...POSE.exit, bobPx: 0, rot: 0, scale: POSE.exitScale, alpha: 0, look: 'idle' };
  }
  if (pose.alpha > 0 && s.flinchMs > 0) {
    pose.look = 'hurt';
    pose.rot -= POSE.flinchRad;
    pose.scale *= 1 - POSE.flinchSquash;
  } else if (pose.alpha > 0 && s.glareMs > 0) {
    pose.look = 'menace';
    pose.scale *= 1 + POSE.glareLunge * Math.sin((1 - s.glareMs / GLARE_MS) * Math.PI);
  }
  return pose;
}

/** The threat's lean toward the player over its length (`k` 0 to 1): in fast, held, and back before the fling. */
function lungeK(k: number): number {
  const IN = 0.35;
  const OUT = 0.8;
  if (k < IN) return Math.sin((k / IN) * (Math.PI / 2));
  return k < OUT ? 1 : 1 - easeInOut((k - OUT) / (1 - OUT));
}

/** The retreat at `k` of its length: he backs away shrinking, turns at the peek point to threaten once more, then slips out. */
function retreatPose(k: number): VillainPose {
  const wave = POSE.waveRad * Math.sin(k * POSE.waveTurns * Math.PI * 2);
  if (k < POSE.lookBackFrom) {
    const u = easeInOut(k / POSE.lookBackFrom);
    return {
      x: lerp(POSE.hold.x, POSE.peek.x, u),
      y: lerp(POSE.hold.y, POSE.peek.y, u),
      bobPx: 0,
      rot: wave,
      scale: lerp(1, POSE.peekScale, u),
      alpha: 1,
      look: 'idle',
    };
  }
  if (k < POSE.lookBackTo) {
    const u = (k - POSE.lookBackFrom) / (POSE.lookBackTo - POSE.lookBackFrom);
    return {
      ...POSE.peek,
      bobPx: 0,
      rot: 0,
      scale: POSE.peekScale * (1 + POSE.lunge * Math.sin(u * Math.PI)),
      alpha: 1,
      look: 'menace',
    };
  }
  const u = easeIn((k - POSE.lookBackTo) / (1 - POSE.lookBackTo));
  return {
    x: lerp(POSE.peek.x, POSE.exit.x, u),
    y: lerp(POSE.peek.y, POSE.exit.y, u),
    bobPx: 0,
    rot: wave,
    scale: lerp(POSE.peekScale, POSE.exitScale, u),
    alpha: 1,
    look: 'idle',
  };
}

/** How far the linger has run, 0 to 1 (0 before it, 1 after). */
function lingerK(s: OpenState): number {
  const b = beatStarts(s.times);
  return clamp01((s.ms - b.linger) / s.times.lingerMs);
}

/** His dark shape's opacity once he has gone: up quickly, held, then away (0 before and after). */
export function shadowAlpha(s: OpenState): number {
  const b = beatStarts(s.times);
  if (s.ms < b.linger || s.ms >= b.done) return 0;
  const k = lingerK(s);
  if (k < POSE.shadowUpBy) return POSE.shadowAlpha * (k / POSE.shadowUpBy);
  if (k < POSE.shadowHoldTo) return POSE.shadowAlpha;
  return POSE.shadowAlpha * (1 - (k - POSE.shadowHoldTo) / (1 - POSE.shadowHoldTo));
}

/** How far the dark shape has drawn back out past the edge as it goes, 0 to 1. */
export function shadowOut(s: OpenState): number {
  const k = lingerK(s);
  return k < POSE.shadowHoldTo ? 0 : easeIn((k - POSE.shadowHoldTo) / (1 - POSE.shadowHoldTo));
}

/** The menacing sky's opacity: full while he is on the stage, clearing from the moment he turns to go. */
export function sunsetAlpha(s: OpenState): number {
  const since = s.ms - beatStarts(s.times).retreat;
  return SUNSET.alpha * (since <= 0 ? 1 : clamp01(1 - since / SUNSET.clearMs));
}

/** The name plate's size, 0 to 1: up with a pop when he lands, away as the fling ends. */
export function plateK(s: OpenState): number {
  const b = beatStarts(s.times);
  if (s.ms < b.menace || s.ms >= b.retreat) return 0;
  const POP_MS = 160;
  return Math.min(clamp01((s.ms - b.menace) / POP_MS), clamp01((b.retreat - s.ms) / POP_MS));
}
