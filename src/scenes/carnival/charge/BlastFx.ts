/**
 * The blast, seen: with `BLAST_REFINED` a translucent water jet (`RefinedBlast.ts`), else the old solid
 * white sheet; a full one ends in a stamp counting the pops ("x12") and the coins they paid ("+340").
 */

import Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { FONT_FAMILY } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { BLAST_REFINED } from './charge.data';
import { CHG } from './chargeArt';
import type { BlastShape, Pt } from './chargeRules';
import { RefinedBlast } from './RefinedBlast';

const SHEET_DEPTH = 50;
const SPRAY_DEPTH = 51;
const STAMP_DEPTH = 92;
/** Pooled droplets and foam puffs (a phone: the smaller counts). */
const POOL = { drops: 60, dropsLow: 22, foam: 18, foamLow: 8 } as const;
/** The column reaches its far end this long after the release, ms. */
const SHOOT_MS = 150;
const HOLD_MS = 110;
const FADE_MS = 380;

export class BlastFx {
  private readonly _drops: Phaser.GameObjects.Image[] = [];
  private readonly _foam: Phaser.GameObjects.Image[] = [];
  private _stamp: Phaser.GameObjects.Text | null = null;
  private _sum: Phaser.GameObjects.Text | null = null;
  private _pops = 0;
  private _gold = 0;
  private readonly _refined: RefinedBlast | null;

  constructor(private readonly _scene: Phaser.Scene) {
    this._refined = BLAST_REFINED ? new RefinedBlast(_scene) : null;
    const low = lightFx();
    const old = this._refined ? 0 : 1;
    for (let i = 0; i < old * (low ? POOL.dropsLow : POOL.drops); i++)
      this._drops.push(_scene.add.image(0, 0, CHG.drop).setDepth(SPRAY_DEPTH).setVisible(false));
    for (let i = 0; i < old * (low ? POOL.foamLow : POOL.foam); i++)
      this._foam.push(_scene.add.image(0, 0, CHG.steam).setDepth(SPRAY_DEPTH).setVisible(false));
  }

  /** Plays a blast of shape `s` from `m` along `angle` in the blaster's colour `tint` (`wash`: a salvo's faint jet). */
  play(m: Pt, angle: number, s: BlastShape, tint: number, wash = false): void {
    if (this._refined) {
      this._refined.play(m, angle, s, tint, wash);
      return void (s.full ? this._startStamp() : this._clearStamp());
    }
    const sc = this._scene;
    const low = lightFx();
    const rot = angle + Math.PI / 2;
    const cam = sc.cameras.main;
    if (s.full) {
      cam.flash(low ? 70 : 120, 255, 255, 255, true);
      cam.shake(low ? 160 : 300, low ? 0.008 : 0.016, true);
      this._flare(m, 2.4);
    } else {
      cam.shake(140, 0.004 + 0.006 * s.share, true);
      this._flare(m, 0.8 + s.share);
    }
    const half = Math.atan2(s.halfEnd, s.length);
    if (s.streaks === 0) {
      this._column(
        CHG.glow,
        m,
        rot,
        s.halfEnd * 3.2,
        s.length * 1.1,
        tint,
        0.55,
        Phaser.BlendModes.ADD,
      );
      this._column(CHG.sheet, m, rot, s.halfEnd * 2.15, s.length, tint, 1);
      this._column(
        CHG.sheet,
        m,
        rot,
        s.halfEnd * 1.1,
        s.length * 1.02,
        0xffffff,
        0.9,
        Phaser.BlendModes.ADD,
      );
    } else {
      for (let i = 0; i < s.streaks; i++) {
        const off = s.streaks === 1 ? 0 : -half + (2 * half * i) / (s.streaks - 1);
        const w = Math.max(40, s.halfBase * 2.2);
        this._column(CHG.streak, m, rot + off, w, s.length / Math.cos(off), tint, 0.95);
      }
    }
    this._spray(m, angle, half, s.length, s.full ? 1 : 0.35 + 0.4 * s.share);
    const end = { x: m.x + Math.cos(angle) * s.length, y: m.y + Math.sin(angle) * s.length };
    const crest = s.full
      ? {
          x: m.x + Math.cos(angle) * Math.min(s.length, m.y - view.top + 40),
          y: Math.max(view.top + 50, end.y),
        }
      : end;
    sc.time.delayedCall(SHOOT_MS * 0.8, () =>
      this._crest(crest, angle, s.full ? s.halfEnd * 0.9 : s.popRadius, s.full),
    );
    void (s.full ? this._startStamp() : this._clearStamp());
  }

  /** A pop landed: the stamp counts it and the coins it paid. */
  popped(gold: number): void {
    this._pops++;
    this._gold += gold;
    if (!this._stamp || !this._sum || this._pops < 2) return;
    this._stamp.setVisible(true);
    this._sum.setVisible(true);
    this._stamp.setText(`×${this._pops}`);
    this._sum.setText(`+${this._gold.toLocaleString('en-GB')}`);
    this._stamp.setScale(1.25);
    this._scene.tweens.add({ targets: this._stamp, scale: 1, duration: 120, ease: 'Back.Out' });
  }

  private _column(
    key: string,
    m: Pt,
    rot: number,
    w: number,
    h: number,
    tint: number,
    alpha: number,
    blend = Phaser.BlendModes.NORMAL,
  ): void {
    const sc = this._scene;
    const img = sc.add
      .image(m.x, m.y, key)
      .setOrigin(0.5, 1)
      .setRotation(rot)
      .setDepth(SHEET_DEPTH);
    img.setBlendMode(blend).setTint(tint).setAlpha(alpha);
    const sx = (w * 0.35) / img.width;
    const fx = w / img.width;
    const fy = h / img.height;
    img.setScale(sx, 0.01);
    sc.tweens.add({ targets: img, scaleY: fy, scaleX: fx, duration: SHOOT_MS, ease: 'Quad.Out' });
    sc.tweens.add({
      targets: img,
      alpha: 0,
      scaleX: fx * 1.15,
      delay: SHOOT_MS + HOLD_MS,
      duration: FADE_MS,
      ease: 'Quad.In',
      onComplete: () => img.destroy(),
    });
  }

  private _flare(m: Pt, size: number): void {
    const sc = this._scene;
    const f = sc.add
      .image(m.x, m.y, CHG.flare)
      .setDepth(SPRAY_DEPTH + 1)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(0.4);
    sc.tweens.add({
      targets: f,
      scale: size,
      alpha: 0,
      duration: 360,
      ease: 'Quad.Out',
      onComplete: () => f.destroy(),
    });
    const r = sc.add
      .image(m.x, m.y, CHG.ring)
      .setDepth(SPRAY_DEPTH + 1)
      .setScale(0.5)
      .setTint(0xdff4ff);
    sc.tweens.add({
      targets: r,
      scale: 2 + size * 1.5,
      alpha: 0,
      duration: 420,
      ease: 'Quad.Out',
      onComplete: () => r.destroy(),
    });
  }

  private _spray(m: Pt, angle: number, half: number, length: number, share: number): void {
    const n = Math.round(this._drops.length * share);
    for (let i = 0; i < n; i++) {
      const d = this._drops.find((q) => !q.visible);
      if (!d) return;
      const a = angle + (Math.random() * 2 - 1) * half * 0.95;
      const far = length * (0.55 + Math.random() * 0.5);
      d.setVisible(true)
        .setPosition(m.x, m.y)
        .setScale(0.6 + Math.random() * 1.2)
        .setAlpha(1);
      this._scene.tweens.add({
        targets: d,
        x: m.x + Math.cos(a) * far,
        y: m.y + Math.sin(a) * far,
        alpha: 0,
        delay: Math.random() * 90,
        duration: 260 + Math.random() * 220,
        ease: 'Quad.Out',
        onComplete: () => d.setVisible(false),
      });
    }
  }

  /** Foam bursts along the top of the blast and falls back. */
  private _crest(c: Pt, angle: number, half: number, full: boolean): void {
    const n = full ? this._foam.length : Math.ceil(this._foam.length / 3);
    const px = -Math.sin(angle);
    const py = Math.cos(angle);
    for (let i = 0; i < n; i++) {
      const f = this._foam.find((q) => !q.visible);
      if (!f) return;
      const u = n === 1 ? 0 : -1 + (2 * i) / (n - 1);
      const x = c.x + px * half * u;
      const y = c.y + py * half * u;
      const big = full ? 1.6 + Math.random() * 1.4 : 0.9 + Math.random() * 0.7;
      f.setVisible(true)
        .setPosition(x, y)
        .setScale(big * 0.4)
        .setAlpha(0.95);
      this._scene.tweens.add({
        targets: f,
        x: x + (Math.random() - 0.5) * 60,
        y: y + 40 + Math.random() * 80,
        scale: big,
        alpha: 0,
        duration: 520 + Math.random() * 300,
        ease: 'Quad.Out',
        onComplete: () => f.setVisible(false),
      });
    }
  }

  private _startStamp(): void {
    this._clearStamp();
    this._pops = 0;
    this._gold = 0;
    const sc = this._scene;
    const y = view.top + view.height * (view.portrait ? 0.56 : 0.42);
    const x = view.portrait ? view.centreX : view.left + view.width * 0.24;
    const style = {
      fontFamily: FONT_FAMILY,
      fontStyle: '700',
      color: '#FFC93C',
      stroke: '#1F2138',
    };
    this._stamp = sc.add
      .text(x, y, '×0', { ...style, fontSize: '96px', strokeThickness: 10 })
      .setOrigin(0.5)
      .setDepth(STAMP_DEPTH)
      .setScale(2.2)
      .setAlpha(0)
      .setVisible(false);
    this._sum = sc.add
      .text(x, y + 78, '+0', { ...style, fontSize: '48px', color: '#F5F2E8', strokeThickness: 7 })
      .setOrigin(0.5)
      .setDepth(STAMP_DEPTH)
      .setAlpha(0)
      .setVisible(false);
    sc.tweens.add({
      targets: this._stamp,
      alpha: 1,
      scale: 1,
      duration: 260,
      delay: 60,
      ease: 'Back.Out',
    });
    sc.tweens.add({ targets: this._sum, alpha: 1, duration: 200, delay: 140 });
    const stamp = this._stamp;
    const sum = this._sum;
    sc.tweens.add({
      targets: [stamp, sum],
      alpha: 0,
      y: '-=40',
      delay: 1500,
      duration: 380,
      ease: 'Quad.In',
      onComplete: () => {
        stamp.destroy();
        sum.destroy();
        if (this._stamp === stamp) this._stamp = this._sum = null;
      },
    });
  }

  private _clearStamp(): void {
    this._stamp?.destroy();
    this._sum?.destroy();
    this._stamp = this._sum = null;
  }

  destroy(): void {
    this._clearStamp();
    this._refined?.destroy();
    this._drops.forEach((d) => d.destroy());
    this._foam.forEach((d) => d.destroy());
  }
}
