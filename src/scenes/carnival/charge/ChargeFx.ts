/**
 * The pressure building, seen: a ring of ticks round the launcher filling white, gold, then orange; a
 * hot glow swelling on the pouch; steam hissing from the muzzle; the band, ring and glow shaking more
 * and more; the screen's edges warming; and at FULL a flare, a shock ring and a throbbing glow. After a
 * blast the ring comes back dim and refills as the launcher pumps up again, with a puff at each pump.
 * Pooled pictures only (painted once in `chargeArt.ts`).
 */

import Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { view } from '../../../utils/view';
import { CHG } from './chargeArt';
import { BLAST_REFINED, REFINED, RING } from './charge.data';
import { CHARGE_TEACH_ON, GHOST_RING } from './chargeLesson.data';
import { BLAST_SALVO_ON, POUCH_SWELL } from './salvo/salvo.data';

const RING_DEPTH = 71;
const GLOW_DEPTH = 69.6;
const VIGNETTE_DEPTH = 88;
const STEAM = 10;
const WHITE = 0xffffff;
const GOLD = 0xffc93c;
const HOT = 0xff8a3d;
const COOL = 0x9fd6f2;
/** The pouch glow and the screen edges at full pressure: softer with the refined blast (no washed screen). */
const SOFT = BLAST_REFINED
  ? {
      glow: REFINED.glowScaleMax / 3.4,
      alpha: REFINED.glowAlphaMax / 0.95,
      vig: REFINED.vignetteMax / 0.44,
    }
  : { glow: 1, alpha: 1, vig: 1 };

/** With the salvo the balloon itself swells in the pouch: its glow steps back so the balloon is seen. */
const DIM = BLAST_SALVO_ON ? POUCH_SWELL.glow : 1;

/** White to gold to orange as `s` goes 0 to 1. */
export function heatTint(s: number): number {
  const c = Phaser.Display.Color;
  if (s < 0.5) {
    const v = c.Interpolate.ColorWithColor(
      c.ValueToColor(WHITE),
      c.ValueToColor(GOLD),
      100,
      s * 200,
    );
    return c.GetColor(v.r, v.g, v.b);
  }
  const v = c.Interpolate.ColorWithColor(
    c.ValueToColor(GOLD),
    c.ValueToColor(HOT),
    100,
    (s - 0.5) * 200,
  );
  return c.GetColor(v.r, v.g, v.b);
}

export class ChargeFx {
  private readonly _ticks: Phaser.GameObjects.Image[] = [];
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _core: Phaser.GameObjects.Image;
  private readonly _vig: Phaser.GameObjects.Image;
  private readonly _steam: Phaser.GameObjects.Image[] = [];
  private _steamAt = 0;
  private _camAt = 0;
  private _shown = 0;
  private _pumps = 0;
  /** The jitter of this frame (the band and ring take it). */
  jitter = { x: 0, y: 0 };

  constructor(private readonly _scene: Phaser.Scene) {
    for (let i = 0; i < RING.ticks; i++)
      this._ticks.push(_scene.add.image(0, 0, CHG.tick).setDepth(RING_DEPTH).setVisible(false));
    const add = Phaser.BlendModes.ADD;
    this._glow = _scene.add
      .image(0, 0, CHG.glow)
      .setDepth(GLOW_DEPTH)
      .setBlendMode(add)
      .setVisible(false);
    this._core = _scene.add
      .image(0, 0, CHG.glow)
      .setDepth(GLOW_DEPTH + 0.1)
      .setBlendMode(add)
      .setVisible(false);
    this._vig = _scene.add.image(0, 0, CHG.vignette).setDepth(VIGNETTE_DEPTH).setVisible(false);
    for (let i = 0; i < STEAM; i++)
      this._steam.push(_scene.add.image(0, 0, CHG.steam).setDepth(GLOW_DEPTH).setVisible(false));
  }

  /** One frame of a pull holding `share` of a full charge (0: still building the still beat), the pouch at `pouch`. */
  charging(
    share: number,
    muzzle: { x: number; y: number },
    pouch: { x: number; y: number },
    full: boolean,
    now: number,
  ): void {
    const light = lightFx();
    const amp = RING.shakePx * share * share * (full ? 1.2 : 1);
    this.jitter = { x: (Math.random() - 0.5) * 2 * amp, y: (Math.random() - 0.5) * 2 * amp };
    const cx = muzzle.x + this.jitter.x;
    const cy = muzzle.y + this.jitter.y;
    this._shown = Math.min(1, this._shown + 0.12);
    const throb = full ? 0.5 + 0.5 * Math.sin(now / 55) : 0;
    this._ring(
      cx,
      cy,
      share,
      full ? HOT : heatTint(share),
      this._shown,
      full ? 1 + 0.08 * throb : 1,
    );
    const hot = full ? HOT : heatTint(share);
    this._glow
      .setVisible(true)
      .setPosition(pouch.x + this.jitter.x, pouch.y + this.jitter.y)
      .setTint(hot)
      .setScale((0.6 + 2.4 * share + 0.5 * throb) * SOFT.glow)
      .setAlpha((0.3 + 0.65 * share) * SOFT.alpha * DIM);
    this._core
      .setVisible(true)
      .setPosition(pouch.x + this.jitter.x, pouch.y + this.jitter.y)
      .setTint(WHITE)
      .setScale(0.3 + 0.9 * share + 0.25 * throb)
      .setAlpha((0.35 + 0.6 * share) * DIM);
    this._vig.setVisible(!light && share > 0.05);
    if (!light) {
      const w = view.width * 1.25;
      const h = view.height * 1.25;
      this._vig.setPosition(view.centreX, view.centreY).setDisplaySize(w, h).setTint(hot);
      this._vig.setAlpha((0.36 * share * share + 0.08 * throb) * SOFT.vig);
    }
    // Steam from the muzzle, faster as the pressure rises.
    const gap = (light ? 260 : 180) - 120 * share;
    if (share > 0.05 && now - this._steamAt > gap) {
      this._steamAt = now;
      this._puff(muzzle.x, muzzle.y - 10, 0.5 + share);
    }
    // The camera trembles a little, more as it nears full.
    if (!light && share > 0.25 && now - this._camAt > 90) {
      this._camAt = now;
      this._scene.cameras.main.shake(100, RING.camShake * share * share, true);
    }
  }

  /** FULL: a flare and a shock ring at the muzzle. */
  fullFlash(muzzle: { x: number; y: number }): void {
    const s = this._scene;
    const flare = s.add
      .image(muzzle.x, muzzle.y, CHG.flare)
      .setDepth(RING_DEPTH + 1)
      .setBlendMode(Phaser.BlendModes.ADD);
    flare.setScale(0.3).setTint(0xfff1c4);
    s.tweens.add({
      targets: flare,
      scale: 1.5,
      alpha: 0,
      duration: 380,
      ease: 'Quad.Out',
      onComplete: () => flare.destroy(),
    });
    const ring = s.add
      .image(muzzle.x, muzzle.y, CHG.ring)
      .setDepth(RING_DEPTH + 1)
      .setTint(HOT)
      .setScale(0.6);
    s.tweens.add({
      targets: ring,
      scale: 2.6,
      alpha: 0,
      duration: 420,
      ease: 'Quad.Out',
      onComplete: () => ring.destroy(),
    });
    if (!lightFx()) s.cameras.main.shake(120, 0.006, true);
  }

  /** The launcher pumping back up after a blast: `p` 0 just fired, 1 ready. */
  cooling(p: number, muzzle: { x: number; y: number }): void {
    this._hidePull();
    if (p >= 1) {
      if (this._pumps > 0) this._ready(muzzle);
      this._pumps = 0;
      return this._ring(muzzle.x, muzzle.y, 0, COOL, 0, 1);
    }
    this._ring(muzzle.x, muzzle.y, p, COOL, 0.75, 1);
    const pump = Math.floor(p * 3);
    if (pump > this._pumps - 1) {
      this._pumps = pump + 1;
      this._puff(muzzle.x, muzzle.y - 6, 1.1);
    }
  }

  /**
   * A pull is held but the pressure has not begun: the ring waits round the launcher at 0%, faint and
   * softly pulsing, so a player who keeps holding sees it start to fill (`chargeLesson.data.ts`).
   */
  ghost(muzzle: { x: number; y: number }, now: number): void {
    this._hidePull();
    this._shown = 0;
    const pulse = 0.5 + 0.5 * Math.sin((now / GHOST_RING.pulseMs) * Math.PI);
    const a = CHARGE_TEACH_ON ? GHOST_RING.alpha + GHOST_RING.pulse * pulse : 0;
    this._ring(muzzle.x, muzzle.y, 0, WHITE, a / 0.35, 1);
  }

  /** Nothing pulled and nothing cooling. */
  idle(): void {
    this._shown = 0;
    this._hidePull();
    for (const t of this._ticks) t.setVisible(false);
  }

  private _hidePull(): void {
    this.jitter = { x: 0, y: 0 };
    this._glow.setVisible(false);
    this._core.setVisible(false);
    this._vig.setVisible(false);
  }

  private _ready(m: { x: number; y: number }): void {
    const s = this._scene;
    const ring = s.add.image(m.x, m.y, CHG.ring).setDepth(RING_DEPTH).setTint(GOLD).setScale(0.9);
    s.tweens.add({
      targets: ring,
      scale: 1.6,
      alpha: 0,
      duration: 300,
      ease: 'Quad.Out',
      onComplete: () => ring.destroy(),
    });
  }

  private _ring(
    cx: number,
    cy: number,
    fill: number,
    tint: number,
    alpha: number,
    scale: number,
  ): void {
    const n = this._ticks.length;
    const lit = fill * n;
    this._ticks.forEach((t, i) => {
      if (alpha <= 0) return void t.setVisible(false);
      // Clockwise from the top.
      const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
      const r = RING.radiusPx * scale;
      const on = i < lit;
      const part = Math.max(0, Math.min(1, lit - i));
      t.setVisible(true)
        .setPosition(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
        .setRotation(a + Math.PI / 2)
        .setScale(on ? 1 + 0.35 * part + (scale - 1) * 3 : 0.75)
        .setTint(on ? tint : 0x6b6f8c)
        .setAlpha(alpha * (on ? 1 : 0.35));
    });
  }

  private _puff(x: number, y: number, size: number): void {
    const p = this._steam.find((q) => !q.visible);
    if (!p) return;
    const dx = (Math.random() - 0.5) * 70;
    p.setVisible(true)
      .setPosition(x, y)
      .setScale(0.3 * size)
      .setAlpha(0.7);
    this._scene.tweens.add({
      targets: p,
      x: x + dx,
      y: y - 50 - Math.random() * 40,
      scale: 0.9 * size,
      alpha: 0,
      duration: 520,
      ease: 'Quad.Out',
      onComplete: () => p.setVisible(false),
    });
  }

  destroy(): void {
    this._ticks.forEach((t) => t.destroy());
    this._steam.forEach((t) => t.destroy());
    this._glow.destroy();
    this._core.destroy();
    this._vig.destroy();
  }
}
