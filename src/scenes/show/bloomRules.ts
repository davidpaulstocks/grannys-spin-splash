/**
 * The maths of Colour returning (docs/DRY_SPELL_PLAN.md section 2), pure so it is unit-tested:
 * how wide a musician's blot of colour is for its charge and the band's mean charge, how a blot
 * spreads and shrinks smoothly like wet paint, the ring of blots a splash wave sends across the
 * picture, and how a baked blot picture is scaled to a wanted radius.
 */

/** A blot at full charge and a band at full speed reaches this many instrument radii. */
export const REACH_IN_RADII = 4.2;
/** The band's mean charge is eased by this power, so a little water still shows, and scaled to this at the top. */
export const BAND_REACH_EXPONENT = 0.6;
export const BAND_REACH_MAX = 1.4;
/** Time constants (ms) of a blot spreading and of it shrinking back: paint spreads fast and dries slowly. */
export const SPREAD_TAU_MS = 170;
export const SHRINK_TAU_MS = 560;
/** A radius closer than this to its target counts as arrived. */
export const SETTLED_PX = 0.4;

/** The wave: a ring of blots from the middle that crosses the picture in WAVE_MS. */
export const WAVE_THICKNESS_PX = 110;
export const WAVE_SPACING_FACTOR = 0.75;
export const WAVE_MAX_BLOTS = 36;
export const WAVE_MIN_BLOTS = 6;
/** The ring's blots shrink by this share by the end of their crossing. */
export const WAVE_FADE_SHARE = 0.5;

/**
 * Colour that stays: each completed act leaves this share of the picture (measured from the middle
 * of the stage toward its farthest corner) in colour for the rest of the show, so progress builds
 * up on screen. It still breathes with the band's mean charge: at a silent band it shrinks to GROUND_DRY_SHARE of itself.
 */
export const GROUND_SHARE_BY_ACTS: readonly number[] = [0, 0.34, 0.62];
export const GROUND_DRY_SHARE = 0.6;

/** The radius of the colour that stays, for the acts completed so far and the band's mean charge. */
export function groundTarget(actsDone: number, bandMean: number, coverRadius: number): number {
  const index = Math.min(GROUND_SHARE_BY_ACTS.length - 1, Math.max(0, Math.floor(actsDone)));
  const share = GROUND_SHARE_BY_ACTS[index] ?? 0;
  const w = Math.min(1, Math.max(0, bandMean));
  return coverRadius * share * (GROUND_DRY_SHARE + (1 - GROUND_DRY_SHARE) * w);
}

/** A point and the radius of colour around it. */
export interface BlotSpec {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
}

/** A smooth 0 to 1 curve, flat at both ends. */
export function smoothstep(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
}

/** How far colour reaches for a band with this mean charge: none when dry, up to BAND_REACH_MAX when full. */
export function bandReach(bandMean: number): number {
  const w = Math.min(1, Math.max(0, bandMean));
  return Math.pow(w, BAND_REACH_EXPONENT) * BAND_REACH_MAX;
}

/** The radius a musician's blot is heading for: its charge (eased), the band's mean charge and the instrument's size. */
export function blotTarget(charge: number, bandMean: number, instrumentRadius: number): number {
  return instrumentRadius * REACH_IN_RADII * smoothstep(charge) * bandReach(bandMean);
}

/** One step of a radius toward its target: fast outward, slow inward, never overshooting. */
export function easeRadius(current: number, target: number, dtMs: number): number {
  const tau = target > current ? SPREAD_TAU_MS : SHRINK_TAU_MS;
  const k = 1 - Math.exp(-Math.max(0, dtMs) / tau);
  const next = current + (target - current) * k;
  return Math.abs(target - next) < SETTLED_PX ? target : next;
}

/** Blends a blot toward covering the whole picture as the finale's reveal (0 to 1) comes in. */
export function revealRadius(radius: number, progress: number, coverRadius: number): number {
  const t = smoothstep(progress);
  return radius + (coverRadius - radius) * t;
}

/** The distance from (x, y) to the farthest corner of a rectangle: how big a wave must grow to cross it. */
export function farthestCorner(
  x: number,
  y: number,
  left: number,
  top: number,
  width: number,
  height: number,
): number {
  const dx = Math.max(Math.abs(x - left), Math.abs(x - (left + width)));
  const dy = Math.max(Math.abs(y - top), Math.abs(y - (top + height)));
  return Math.hypot(dx, dy);
}

/**
 * The blots of a splash wave `progress` (0 to 1) of the way across: a ring around (cx, cy) whose
 * radius grows from nothing to `maxRadius`, made of overlapping blots as thick as the ring and
 * shrinking a little as it goes. `maxBlots` caps the count (a slow phone asks for fewer).
 */
export function waveBlots(
  progress: number,
  cx: number,
  cy: number,
  maxRadius: number,
  maxBlots = WAVE_MAX_BLOTS,
): readonly BlotSpec[] {
  if (progress <= 0 || progress >= 1) return [];
  const ringRadius = smoothstep(progress) * (maxRadius + WAVE_THICKNESS_PX);
  const thickness = WAVE_THICKNESS_PX * (1 - WAVE_FADE_SHARE * progress);
  const circumference = 2 * Math.PI * ringRadius;
  const count = Math.min(
    maxBlots,
    Math.max(WAVE_MIN_BLOTS, Math.ceil(circumference / (thickness * WAVE_SPACING_FACTOR))),
  );
  const blots: BlotSpec[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    blots.push({
      x: cx + Math.cos(angle) * ringRadius,
      y: cy + Math.sin(angle) * ringRadius,
      radius: thickness,
    });
  }
  return blots;
}

/**
 * The scale of a baked blot picture so its body measures `radius` logical px in the mask, which
 * is itself drawn at `maskScale` of logical size. `bodyHalf` is the texture's body radius in
 * logical px at its own density, and `bakedScale` the density factor (1 / RENDER_SCALE).
 */
export function blotScale(
  radius: number,
  bodyHalf: number,
  maskScale: number,
  bakedScale: number,
): number {
  if (bodyHalf <= 0) return 0;
  return (radius * maskScale * bakedScale) / bodyHalf;
}
