/**
 * Makes the water's flight readable on a phone (shooting-range games: see the shot fly, see
 * whether it landed). A bright sparkle rides the tip of each stream while it is in the air; when a
 * shot ends, a hit gets a small mint tick on the instrument (the blast feel itself is the verb
 * layer's) and a miss gets a flat ripple where it fell with a few droplets, so the player can read
 * "short" or "long" without a finger over anything. Pure rule in touchRules; sizes in touch.data.
 */

import type Phaser from 'phaser';

import type { WaterParticle } from '../../../entities/waterParticle/WaterParticle';
import { impactPoolFor } from '../../../entities/waterParticle/impactPool';
import { addBaked, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { EASE } from '../../../utils/tween';
import type { ConcertKit } from '../concertKit.types';
import { droplets } from '../verb/verbFx';
import {
  HIT_TICK,
  LANDING_DEPTH,
  LANDING_GAP_MS,
  MISS_RIPPLE,
  TIP_DEPTH,
  TIP_SIZE,
  TIP_SPARKLES,
} from './touch.data';
import { isHitLanding, type Disc } from './touchRules';

const KEY = 'concert-tip-sparkle';

export class FlightRead {
  private readonly _tips: Phaser.GameObjects.Image[] = [];
  private readonly _last = new Map<WaterParticle, { x: number; y: number }>();
  private _hitAt = -Infinity;
  private _missAt = -Infinity;

  constructor(
    private readonly _kit: ConcertKit,
    private readonly _colour: number,
  ) {
    bakeGraphics(_kit.scene, KEY, 22, (g) => {
      g.fillStyle(0xffffff, 0.35).fillCircle(0, 0, 20);
      g.fillStyle(0xffffff, 1).fillCircle(0, 0, 9);
      g.fillStyle(0xffffff, 0.9).fillRect(-21, -2, 42, 4).fillRect(-2, -21, 4, 42);
    });
    for (let i = 0; i < TIP_SPARKLES; i++) {
      this._tips.push(addBaked(_kit.scene, KEY).setDepth(TIP_DEPTH).setVisible(false));
    }
  }

  private _targets(): Disc[] {
    const kit = this._kit;
    const out: Disc[] = kit.wall.spinners.map((s) => ({ x: s.x, y: s.y, r: s.hitRadius }));
    const ports = [
      kit.visitors,
      kit.drylings,
      kit.guests,
      kit.flyers,
      kit.enemies,
      kit.ghost,
      kit.crate,
      kit.gramophone,
      kit.paint,
    ];
    for (const port of ports) {
      for (const p of port.aimPoints) out.push({ x: p.x, y: p.y, r: p.aimRadius });
    }
    return out;
  }

  /** Each frame while a finger plays: sparkles on the leading shots, marks where shots ended. */
  update(time: number, active: boolean): void {
    const live: WaterParticle[] = [];
    for (const child of this._kit.pool.getChildren()) {
      const p = child as WaterParticle;
      if (p.active && p.stream >= 0) live.push(p);
    }
    if (!active) {
      this._last.clear();
      for (const t of this._tips) t.setVisible(false);
      return;
    }
    // The leading shot (the oldest) of each stream carries the sparkle.
    const lead = new Map<number, WaterParticle>();
    for (const p of live) {
      const best = lead.get(p.stream);
      if (!best || p.seq < best.seq) lead.set(p.stream, p);
    }
    const leaders = [...lead.values()];
    this._tips.forEach((tip, i) => {
      const p = leaders[i];
      if (!p) return void tip.setVisible(false);
      const twinkle = 0.85 + 0.15 * Math.sin(time / 45 + i);
      tip
        .setVisible(true)
        .setPosition(p.x, p.y)
        .setScale(TIP_SIZE * twinkle)
        .setRotation(time / 400);
    });
    const liveSet = new Set(live);
    for (const [p, at] of this._last) {
      if (liveSet.has(p)) continue;
      this._last.delete(p);
      this._landed(at, time);
    }
    for (const p of live) this._last.set(p, { x: p.x, y: p.y });
  }

  private _landed(at: { x: number; y: number }, time: number): void {
    const kit = this._kit;
    const hit = isHitLanding(at, this._targets());
    if (hit ? time - this._hitAt < LANDING_GAP_MS : time - this._missAt < LANDING_GAP_MS) return;
    const mark = hit ? HIT_TICK : MISS_RIPPLE;
    if (hit) this._hitAt = time;
    else {
      this._missAt = time;
      droplets(kit.scene, at.x, at.y, this._colour);
    }
    impactPoolFor(kit.scene).play({
      kind: 'hit',
      shape: 'ring',
      size: mark.radius,
      thickness: mark.stroke,
      x: at.x,
      y: at.y,
      colour: hit ? COLOUR.mintGreen : 0xffffff,
      strokeColour: hit ? COLOUR.mintGreen : 0xffffff,
      alpha: mark.alpha,
      depth: LANDING_DEPTH,
      to: { scale: mark.growth },
      duration: mark.ms,
      ease: EASE.standardOut,
    });
  }

  destroy(): void {
    for (const t of this._tips) t.destroy();
  }
}
