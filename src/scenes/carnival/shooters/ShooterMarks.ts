/**
 * What an angry creature wears and draws: a pulsing red ring behind it and an angry badge over its
 * head (pooled, one pair per angry creature), and, while it aims, a dotted red line with an
 * arrowhead from it to Granny's hands that grows, pulses and flashes white just before the throw.
 * Every piece is a baked picture.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { AIM_LOOK } from './shooters.data';
import { BADGE_R, FLASH_R, RING_R, SHOOT_ART } from './shooterArt';
import { aimReach } from './shooterRules';

const RING_DEPTH = 9;
const BADGE_DEPTH = 12;
const LINE_DEPTH = 21;

export interface Mark {
  ring: Phaser.GameObjects.Image;
  badge: Phaser.GameObjects.Image;
  used: boolean;
}

export interface AimLine {
  dots: Phaser.GameObjects.Image[];
  head: Phaser.GameObjects.Image;
  flash: Phaser.GameObjects.Image;
  used: boolean;
}

/** Where a creature is and how big. */
export interface Body {
  readonly x: number;
  readonly y: number;
  readonly size: number;
}

export class ShooterMarks {
  private readonly _marks: Mark[];
  private readonly _lines: AimLine[];

  constructor(scene: Phaser.Scene, markCap: number, lineCap: number, dots: number) {
    const img = (key: string, depth: number) =>
      scene.add.image(0, 0, key).setDepth(depth).setVisible(false);
    this._marks = Array.from({ length: markCap }, () => ({
      ring: img(SHOOT_ART.ring, RING_DEPTH),
      badge: img(SHOOT_ART.badge, BADGE_DEPTH),
      used: false,
    }));
    this._lines = Array.from({ length: lineCap }, () => ({
      dots: Array.from({ length: dots }, () => img(SHOOT_ART.dot, LINE_DEPTH)),
      head: img(SHOOT_ART.head, LINE_DEPTH + 1),
      flash: img(SHOOT_ART.flash, BADGE_DEPTH + 1),
      used: false,
    }));
  }

  /** A free mark, or null when every one is in use. */
  takeMark(): Mark | null {
    const m = this._marks.find((q) => !q.used);
    if (m) m.used = true;
    return m ?? null;
  }

  dropMark(m: Mark): void {
    m.used = false;
    m.ring.setVisible(false);
    m.badge.setVisible(false);
  }

  /** Draws a mark round `b` at clock `s` seconds; `aiming` makes it pulse faster and swell. */
  drawMark(m: Mark, b: Body, s: number, aiming: boolean, phase: number): void {
    const hz = aiming ? AIM_LOOK.ringAimHz : AIM_LOOK.ringHz;
    const beat = 0.5 + 0.5 * Math.sin((s * hz + phase) * Math.PI * 2);
    const ringPx = b.size * (aiming ? 0.72 : 0.56) * (1 + (aiming ? 0.14 : 0.06) * beat);
    m.ring
      .setVisible(true)
      .setPosition(b.x, b.y)
      .setScale(BAKED_SCALE * (ringPx / (RING_R * 0.94)))
      .setAlpha(aiming ? 0.85 + 0.15 * beat : 0.35 + 0.2 * beat);
    const badgePx = Math.max(46, Math.min(64, b.size * 0.42)) * (aiming ? 1.15 + 0.1 * beat : 1);
    const bob = Math.sin((s * 2.2 + phase) * Math.PI * 2) * 3;
    m.badge
      .setVisible(true)
      .setPosition(b.x + b.size * 0.22, b.y - b.size * 0.48 - badgePx * 0.4 + bob)
      .setScale(BAKED_SCALE * (badgePx / (BADGE_R * 2)))
      .setRotation(aiming ? Math.sin(s * 40) * 0.12 : 0);
  }

  /** A free aim line, or null. */
  takeLine(): AimLine | null {
    const l = this._lines.find((q) => !q.used);
    if (l) l.used = true;
    return l ?? null;
  }

  dropLine(l: AimLine): void {
    l.used = false;
    for (const d of l.dots) d.setVisible(false);
    l.head.setVisible(false);
    l.flash.setVisible(false);
  }

  /**
   * The line from `from` toward `to` at share `u` (0 to 1) of the aim, clock `s`; `teach` pulses it
   * bigger. It grows over the first stretch, then holds, its dots marching toward Granny, and
   * flashes white over the last 25%.
   */
  drawLine(
    l: AimLine,
    from: Body,
    to: { x: number; y: number },
    u: number,
    s: number,
    teach: boolean,
  ): void {
    const reach = aimReach(u, AIM_LOOK.growShare);
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const len = Math.hypot(dx, dy) || 1;
    const start = Math.min(len * 0.5, from.size * 0.45);
    const end = start + (len - start - 40) * reach;
    const n = l.dots.length;
    const late = u > 0.75;
    const flashOn = late && Math.sin(s * AIM_LOOK.flashHz * Math.PI * 2) > 0;
    const march = (s * 1.6) % 1;
    const pulse = teach ? 1.25 + 0.25 * Math.sin(s * 9) : 1;
    l.dots.forEach((d, i) => {
      const k = (i + march) / n;
      const at = start + (len - start - 40) * k;
      if (at > end) {
        d.setVisible(false);
        return;
      }
      const sz = (0.8 + 0.55 * k) * pulse;
      d.setVisible(true)
        .setPosition(from.x + (dx / len) * at, from.y + (dy / len) * at)
        .setScale(BAKED_SCALE * sz)
        .setAlpha(0.55 + 0.45 * k);
      if (flashOn) d.setTintFill(0xffffff);
      else d.clearTint();
    });
    l.head
      .setVisible(reach > 0.05)
      .setPosition(from.x + (dx / len) * end, from.y + (dy / len) * end)
      .setRotation(Math.atan2(dy, dx))
      .setScale(BAKED_SCALE * 1.4 * pulse * (late ? 1.2 : 1));
    if (flashOn) l.head.setTintFill(0xffffff);
    else l.head.clearTint();
    // The creature flashes a white ring just before it throws.
    const fl = Math.max(0, (u - 0.8) / 0.2);
    l.flash
      .setVisible(fl > 0)
      .setPosition(from.x, from.y)
      .setScale(BAKED_SCALE * ((from.size * (0.5 + 0.25 * fl)) / FLASH_R))
      .setAlpha(fl > 0 ? 0.4 + 0.6 * (flashOn ? 1 : 0.5) : 0);
  }

  destroy(): void {
    for (const m of this._marks) {
      m.ring.destroy();
      m.badge.destroy();
    }
    for (const l of this._lines) {
      for (const d of l.dots) d.destroy();
      l.head.destroy();
      l.flash.destroy();
    }
  }
}
