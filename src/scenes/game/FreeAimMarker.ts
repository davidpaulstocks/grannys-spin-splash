/**
 * Shows a child where free-aimed water is going (2026-11-27). Owner, watching
 * a trackpad: "where the end of the projectile hits the cursor, there's a
 * bigger visual impact, so that it is clear that the player needs to scroll
 * down a little bit." Two things: a clear reticle (a Cloud ring with an Ink
 * outline and a centre dot, readable on the light Garden and the dark Disco)
 * and, while water flows at a free point, a pulsing ring plus the gun's own
 * landing splash there. All the splash pieces come from the scene's one
 * impact pool, so the cap of 120 holds.
 *
 * A mouse also gets a crosshair (2026-12-07, the owner: "quite hard to see
 * where your cursor is"). The OS cursor is hidden while a mouse steers and the
 * small reticle only showed on bare wall, so on an instrument there was no
 * cursor at all. The crosshair is bigger, is baked once into a picture, and
 * stays on screen the whole time a mouse steers, at the point the hand is on.
 */

import type Phaser from 'phaser';

import {
  AIM_LANDING_RING_GROWTH,
  AIM_LANDING_RING_MS,
  AIM_LANDING_RING_RADIUS,
  AIM_LANDING_RING_STROKE,
  AIM_LANDING_SPLASH_MS,
  AIM_RETICLE_DEPTH,
  AIM_RETICLE_DOT_RADIUS,
  AIM_RETICLE_OUTLINE,
  AIM_RETICLE_RADIUS,
  AIM_RETICLE_STROKE,
  CROSSHAIR_DEPTH,
  CROSSHAIR_DOT_RADIUS,
  CROSSHAIR_OUTLINE,
  CROSSHAIR_RING_RADIUS,
  CROSSHAIR_STROKE,
  CROSSHAIR_TICK_FROM,
  CROSSHAIR_TICK_TO,
} from '../../config';
import type { GunDef } from '../../entities/gun/gun.types';
import { impactPoolFor } from '../../entities/waterParticle/impactPool';
import { spawnImpact } from '../../entities/waterParticle/projectiles/impacts';
import { addBaked, bakeGraphics } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { EASE } from '../../utils/tween';

interface Point {
  readonly x: number;
  readonly y: number;
}

const CROSSHAIR_KEY = 'aim_crosshair';
/** The four ticks point up, right, down and left. */
const TICK_DIRECTIONS: readonly Point[] = [
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
];

/** One pass of the crosshair's ring and ticks, `extra` px fatter than the bright stroke (the Ink outline). */
function strokeCrosshair(g: Phaser.GameObjects.Graphics, colour: number, extra: number): void {
  g.lineStyle(CROSSHAIR_STROKE + extra * 2, colour, 1);
  g.strokeCircle(0, 0, CROSSHAIR_RING_RADIUS);
  for (const d of TICK_DIRECTIONS) {
    g.lineBetween(
      d.x * (CROSSHAIR_TICK_FROM - extra),
      d.y * (CROSSHAIR_TICK_FROM - extra),
      d.x * (CROSSHAIR_TICK_TO + extra),
      d.y * (CROSSHAIR_TICK_TO + extra),
    );
  }
}

/** Draws the mouse crosshair around (0, 0): Ink underneath, Cloud on top, a Heat Orange centre. */
function drawCrosshair(g: Phaser.GameObjects.Graphics): void {
  strokeCrosshair(g, COLOUR.ink, CROSSHAIR_OUTLINE);
  g.fillStyle(COLOUR.ink, 1);
  g.fillCircle(0, 0, CROSSHAIR_DOT_RADIUS + CROSSHAIR_OUTLINE);
  strokeCrosshair(g, COLOUR.cloud, 0);
  g.fillStyle(COLOUR.heatOrange, 1);
  g.fillCircle(0, 0, CROSSHAIR_DOT_RADIUS);
}

export class FreeAimMarker {
  private readonly _reticle: Phaser.GameObjects.Graphics;
  private readonly _crosshair: Phaser.GameObjects.Image;
  private _lastSplashAt = -Infinity;

  constructor(private readonly _scene: Phaser.Scene) {
    const g = _scene.add.graphics().setDepth(AIM_RETICLE_DEPTH).setVisible(false);
    // Ink outline first, then the Cloud ring and dot on top of it.
    g.lineStyle(AIM_RETICLE_STROKE + AIM_RETICLE_OUTLINE * 2, COLOUR.ink, 1);
    g.strokeCircle(0, 0, AIM_RETICLE_RADIUS);
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(0, 0, AIM_RETICLE_DOT_RADIUS + AIM_RETICLE_OUTLINE);
    g.lineStyle(AIM_RETICLE_STROKE, COLOUR.cloud, 1);
    g.strokeCircle(0, 0, AIM_RETICLE_RADIUS);
    g.fillStyle(COLOUR.cloud, 1);
    g.fillCircle(0, 0, AIM_RETICLE_DOT_RADIUS);
    this._reticle = g;
    bakeGraphics(
      _scene,
      CROSSHAIR_KEY,
      CROSSHAIR_TICK_TO + CROSSHAIR_OUTLINE + CROSSHAIR_STROKE,
      drawCrosshair,
    );
    this._crosshair = addBaked(_scene, CROSSHAIR_KEY).setDepth(CROSSHAIR_DEPTH).setVisible(false);
  }

  /**
   * One frame. `free` is true while the aim is on bare wall (not snapped to
   * an instrument or on a visitor); `flowing` while water is leaving the gun.
   * `mouse` is where a steering mouse is, or null when a finger steers (or
   * nothing has moved yet): with a mouse the crosshair shows there always and
   * the small reticle is not needed.
   */
  update(
    time: number,
    point: Point,
    free: boolean,
    flowing: boolean,
    gun: GunDef,
    mouse: Point | null,
  ): void {
    this._reticle.setVisible(free && !mouse).setPosition(point.x, point.y);
    this._crosshair.setVisible(mouse !== null);
    if (mouse) this._crosshair.setPosition(mouse.x, mouse.y);
    if (!free || !flowing || time - this._lastSplashAt < AIM_LANDING_SPLASH_MS) return;
    this._lastSplashAt = time;
    spawnImpact(this._scene, point.x, point.y, gun);
    impactPoolFor(this._scene).play({
      kind: 'hit',
      shape: 'ring',
      size: AIM_LANDING_RING_RADIUS,
      thickness: AIM_LANDING_RING_STROKE,
      x: point.x,
      y: point.y,
      colour: gun.particleColour,
      strokeColour: gun.particleColour,
      alpha: 0.9,
      depth: AIM_RETICLE_DEPTH - 1,
      to: { scale: AIM_LANDING_RING_GROWTH },
      duration: AIM_LANDING_RING_MS,
      ease: EASE.standardOut,
    });
  }

  /** Hides the reticle and the crosshair (the gig is over, or the game is paused). */
  hide(): void {
    this._reticle.setVisible(false);
    this._crosshair.setVisible(false);
  }
}
