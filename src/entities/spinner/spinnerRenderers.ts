/**
 * Procedural draw routines for each spinner style, rewritten from the
 * reference prototype's `redrawSpinner`/`_drawCog`/`_drawDisco`/
 * `_drawGolden` (CLAUDE.md §2 — behavioural/visual reference, not a
 * verbatim port). Module-internal to Spinner.ts; not a shared type.
 *
 * Blade/body colours stay the prototype's own (kept for physics/
 * behavioural fidelity per data/spinners.ts's header); the state GLOW
 * re-skins to the production hero palette (Sprint 2 story 2.7/2.8) since
 * that's pure UI feedback, not tuned gameplay data.
 */

import type Phaser from 'phaser';

import { MOUNT_RADIUS_SCALE } from './spinner.data';
import { SpinnerState, type SpinnerDef } from './spinner.types';
import { COLOUR } from '../../utils/colour';
import { drawBlades, drawCog, drawDisco, drawGolden } from './spinnerShapesBasic';
import {
  drawCitrus,
  drawSawBlade,
  drawCandySwirl,
  drawDaisy,
  drawRecord,
  drawSparkleOverlay,
  drawWhisk,
} from './spinnerShapesWorld';
import { OUTLINE_WIDTH } from './spinnerShapeKit';

/**
 * Brightness multiplier per state — dimmest at STOPPED, full colour at
 * FULL. Floor raised 2026-09-12 (0.38 -> 0.6 at STOPPED): the old values
 * were set while a cream scrim sat between the spinners and the
 * background, so heavy dimming still read as "a colour, just muted."
 * With the scrim gone and the real illustrations at full vibrancy behind
 * them, 0.38 turned every idle spinner into a near-black silhouette that
 * lost its world palette entirely. State is still legible without the
 * extra darkness — the glow ring, spin speed and wobble all carry it.
 */
const DIM_BY_STATE: Record<SpinnerState, number> = {
  [SpinnerState.STOPPED]: 0.6,
  [SpinnerState.SLOW]: 0.78,
  [SpinnerState.MEDIUM]: 0.9,
  [SpinnerState.FULL]: 1.0,
};

/** Contact shadow under each spinner so it sits on the wall rather than floating in front of it. */
const SHADOW_OFFSET = 4;
const SHADOW_ALPHA = 0.22;
/** Funfair's backing plate — a shooting-gallery target board (SpinnerDef.mount). */
function drawTargetMount(g: Phaser.GameObjects.Graphics, def: SpinnerDef): void {
  const r = def.r * MOUNT_RADIUS_SCALE;
  g.fillStyle(COLOUR.cloud, 0.92);
  g.fillCircle(0, 0, r);
  g.fillStyle(COLOUR.grannyPink, 0.85);
  g.fillCircle(0, 0, r * 0.78);
  g.fillStyle(COLOUR.cloud, 0.92);
  g.fillCircle(0, 0, r * 0.56);
  g.lineStyle(OUTLINE_WIDTH, COLOUR.ink, 0.85);
  g.strokeCircle(0, 0, r);
}

function drawGlow(g: Phaser.GameObjects.Graphics, def: SpinnerDef, state: SpinnerState): void {
  const r = def.r;
  if (state === SpinnerState.FULL) {
    const glowColour = def.style === 'disco' ? COLOUR.grannyPink : COLOUR.sunnyGold;
    g.fillStyle(glowColour, def.style === 'golden' ? 0.4 : 0.22);
    g.fillCircle(0, 0, r + 14);
    g.fillStyle(COLOUR.sunnyGold, 0.1);
    g.fillCircle(0, 0, r + 28);
  } else if (state === SpinnerState.MEDIUM) {
    g.fillStyle(COLOUR.waterBlue, 0.14);
    g.fillCircle(0, 0, r + 8);
  } else if (state === SpinnerState.SLOW) {
    g.fillStyle(COLOUR.heatOrange, 0.08);
    g.fillCircle(0, 0, r + 4);
  }
}

/** Draws a spinner's blades for its def and state, around (0, 0). Baked once per look by spinnerArt.ts. */
export function drawSpinnerBlades(
  bladeGfx: Phaser.GameObjects.Graphics,
  def: SpinnerDef,
  state: SpinnerState,
): void {
  const dim = DIM_BY_STATE[state];
  if (def.style === 'cog') drawCog(bladeGfx, def, dim);
  else if (def.style === 'disco') drawDisco(bladeGfx, def, dim);
  else if (def.style === 'golden') drawGolden(bladeGfx, def, dim);
  else if (def.style === 'whisk') drawWhisk(bladeGfx, def, dim);
  else if (def.style === 'sawblade') drawSawBlade(bladeGfx, def, dim);
  else if (def.style === 'candyswirl') drawCandySwirl(bladeGfx, def, dim);
  else if (def.style === 'daisy') drawDaisy(bladeGfx, def, dim);
  else if (def.style === 'record') drawRecord(bladeGfx, def, dim);
  else if (def.style === 'citrus') drawCitrus(bladeGfx, def, dim);
  else drawBlades(bladeGfx, def, dim);
  if (def.sparkle) drawSparkleOverlay(bladeGfx, def, dim);
}

/** Draws what sits behind the blades: the contact shadow, a mount board, and the glow for its state. */
export function drawSpinnerGlow(
  glowGfx: Phaser.GameObjects.Graphics,
  def: SpinnerDef,
  state: SpinnerState,
): void {
  // Contact shadow first, under the glow — lower-right per CLAUDE.md §5.4's
  // single upper-left light source, so the spinner reads as mounted on the
  // wall behind it rather than hovering in front of the illustration.
  glowGfx.fillStyle(COLOUR.ink, SHADOW_ALPHA);
  glowGfx.fillCircle(
    SHADOW_OFFSET,
    SHADOW_OFFSET,
    (def.mount ? def.r * MOUNT_RADIUS_SCALE : def.r) * 0.92,
  );
  if (def.mount === 'target') drawTargetMount(glowGfx, def);
  drawGlow(glowGfx, def, state);
}
