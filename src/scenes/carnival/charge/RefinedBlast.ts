/**
 * The blast as a water shot (`BLAST_REFINED`): a translucent jet that shoots up from the launcher behind
 * the creatures (so they stay readable through it), a thin bright core, ripples travelling up it, beads
 * of water and foam flecks streaming off its edges, a short soft bloom at the muzzle and a foam crest
 * where it breaks. A partial blast is the same in narrow jets. Every picture is pooled and reused.
 */

import Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { view } from '../../../utils/view';
import { BLA, warmBlastArt } from './blastArt';
import { REFINED as R } from './charge.data';
import { CHG } from './chargeArt';
import type { BlastShape, Pt } from './chargeRules';
import { SALVO_WASH as W } from './salvo/salvo.data';

const JETS = 5;
type Img = Phaser.GameObjects.Image;

export class RefinedBlast {
  private readonly _bodies: Img[] = [];
  private readonly _cores: Img[] = [];
  private readonly _ripples: Img[] = [];
  private readonly _drops: Img[] = [];
  private readonly _flecks: Img[] = [];
  private readonly _crest: Img[] = [];
  private readonly _bloom: Img;
  private readonly _ring: Img;
  /** The jet's alpha this time (1, or the wash's behind a salvo). */
  private _soft = 1;

  constructor(private readonly _scene: Phaser.Scene) {
    warmBlastArt(_scene);
    const n = (pair: readonly [number, number]): number => (lightFx() ? pair[1] : pair[0]);
    const add = (list: Img[], count: number, key: string, depth: number): void => {
      for (let i = 0; i < count; i++)
        list.push(_scene.add.image(0, 0, key).setDepth(depth).setVisible(false));
    };
    add(this._bodies, JETS, BLA.jet, R.bodyDepth);
    add(this._cores, JETS, BLA.core, R.bodyDepth + 0.05);
    add(this._ripples, n(R.ripples), BLA.ripple, R.bodyDepth + 0.1);
    add(this._flecks, n(R.flecks), BLA.fleck, R.bodyDepth + 0.15);
    add(this._drops, n(R.drops), BLA.bead, R.sprayDepth);
    add(this._crest, n(R.crest), CHG.steam, R.sprayDepth);
    const ADD = Phaser.BlendModes.ADD;
    for (const c of this._cores) c.setOrigin(0.5, 1).setBlendMode(ADD);
    for (const b of this._bodies) b.setOrigin(0.5, 1);
    for (const r of this._ripples) r.setBlendMode(ADD);
    this._bloom = _scene.add
      .image(0, 0, BLA.bloom)
      .setDepth(R.sprayDepth + 1)
      .setBlendMode(ADD);
    this._ring = _scene.add
      .image(0, 0, CHG.ring)
      .setDepth(R.sprayDepth + 1)
      .setTint(0xcfeeff);
    this._bloom.setVisible(false);
    this._ring.setVisible(false);
  }

  /** Plays a blast of shape `s` from `m` along `angle` in the blaster's colour `tint` (`soft`: a faint wash behind a salvo of bombs). */
  play(m: Pt, angle: number, full: BlastShape, tint: number, soft = false): void {
    const s = soft ? { ...full, length: full.length * W.length } : full;
    this._soft = soft ? W.alpha : 1;
    const low = lightFx();
    const cam = this._scene.cameras.main;
    const [ms, amt] = low ? R.shakeLow : R.shake;
    if (s.full) cam.shake(ms, amt, true);
    else cam.shake(120, 0.003 + 0.004 * s.share, true);
    this._burst(m, s.full ? R.bloomScale : 1.2 + 1.4 * s.share);
    const wash = mix(0xffffff, tint, R.tintMix);
    const half = Math.atan2(s.halfEnd, s.length);
    const jets = s.full ? 1 : s.streaks;
    const w = (s.full ? s.halfEnd * 2.1 : Math.max(60, s.halfBase * 3)) * (soft ? W.width : 1);
    for (let i = 0; i < jets; i++) {
      const off = jets === 1 ? 0 : -half + (2 * half * i) / (jets - 1);
      this._jet(i, m, angle + off, w, s.length / Math.cos(off), wash);
    }
    const share = (s.full ? 1 : 0.3 + 0.4 * s.share) * (soft ? W.extras : 1);
    const hw = (t: number): number => (w / 2) * (0.22 + 0.78 * t);
    this._ripple(m, angle, s.length, hw, s.full && !soft ? this._ripples.length : 1);
    this._edges(m, angle, s.length, hw, share);
    const top = s.full ? Math.min(s.length, m.y - view.top + 30) : s.length;
    const crest = { x: m.x + Math.cos(angle) * top, y: m.y + Math.sin(angle) * top };
    this._scene.time.delayedCall(R.shootMs * 0.85, () =>
      this._foam(crest, angle, s.full ? hw(top / s.length) : s.popRadius, s.full && !soft),
    );
  }

  private _burst(m: Pt, size: number): void {
    const sc = this._scene;
    sc.tweens.killTweensOf([this._bloom, this._ring]);
    this._bloom.setVisible(true).setPosition(m.x, m.y).setScale(0.6).setAlpha(0.85);
    sc.tweens.add({
      targets: this._bloom,
      scale: size,
      alpha: 0,
      duration: R.bloomMs,
      ease: 'Quad.Out',
      onComplete: () => this._bloom.setVisible(false),
    });
    this._ring.setVisible(true).setPosition(m.x, m.y).setScale(0.5).setAlpha(0.55);
    sc.tweens.add({
      targets: this._ring,
      scale: 1 + size * 0.7,
      alpha: 0,
      duration: 300,
      ease: 'Quad.Out',
      onComplete: () => this._ring.setVisible(false),
    });
  }

  /** One jet: the body behind the creatures and its core, growing up from the muzzle, then fading. */
  private _jet(i: number, m: Pt, angle: number, w: number, h: number, wash: number): void {
    const sc = this._scene;
    const rot = angle + Math.PI / 2;
    for (const [img, width, alpha] of [
      [this._bodies[i], w, this._soft],
      [this._cores[i], w * R.coreWidth, R.coreAlpha * this._soft],
    ] as const) {
      sc.tweens.killTweensOf(img);
      const fx = width / img.width;
      const fy = h / img.height;
      img.setVisible(true).setPosition(m.x, m.y).setRotation(rot).setTint(wash).setAlpha(alpha);
      img.setScale(fx * 0.4, fy * 0.02);
      sc.tweens.add({
        targets: img,
        scaleX: fx,
        scaleY: fy,
        duration: R.shootMs,
        ease: 'Quad.Out',
      });
      sc.tweens.add({
        targets: img,
        alpha: 0,
        scaleX: fx * 1.12,
        scaleY: fy * 1.04,
        delay: R.shootMs + R.holdMs,
        duration: R.fadeMs,
        ease: 'Sine.In',
        onComplete: () => img.setVisible(false),
      });
    }
  }

  /** Rings of water travelling up the jet, each as wide as the jet where it is. */
  private _ripple(m: Pt, angle: number, len: number, hw: (t: number) => number, n: number): void {
    const ux = Math.cos(angle);
    const uy = Math.sin(angle);
    for (let i = 0; i < n; i++) {
      const r = this._ripples[i];
      if (!r) return;
      this._scene.tweens.killTweensOf(r);
      r.setVisible(false).setRotation(angle + Math.PI / 2);
      const p = { t: 0 };
      this._scene.tweens.add({
        targets: p,
        t: 1,
        delay: 30 + i * 55,
        duration: 360,
        ease: 'Sine.In',
        onUpdate: () => {
          const t = 0.06 + 0.9 * p.t;
          const sw = Math.min(hw(t) * 1.4, R.rippleMaxPx) / r.width;
          r.setVisible(true).setPosition(m.x + ux * len * t, m.y + uy * len * t);
          r.setScale(sw, sw * 0.6).setAlpha(0.45 * Math.sin(Math.PI * p.t));
        },
        onComplete: () => r.setVisible(false),
      });
    }
  }

  /** Beads of water flung off both edges, and foam flecks streaming up inside the jet. */
  private _edges(
    m: Pt,
    angle: number,
    len: number,
    hw: (t: number) => number,
    share: number,
  ): void {
    const sc = this._scene;
    const ux = Math.cos(angle);
    const uy = Math.sin(angle);
    const px = -uy;
    const py = ux;
    const nd = Math.round(this._drops.length * share);
    for (let i = 0; i < nd; i++) {
      const d = this._drops[i];
      sc.tweens.killTweensOf(d);
      const t = 0.08 + Math.random() * 0.8;
      const side = i % 2 ? 1 : -1;
      const x = m.x + ux * len * t + px * side * hw(t) * 0.92;
      const y = m.y + uy * len * t + py * side * hw(t) * 0.92;
      const out = 25 + Math.random() * 70;
      const up = 20 + Math.random() * 60;
      d.setVisible(true)
        .setPosition(x, y)
        .setScale(0.45 + Math.random() * 0.7)
        .setAlpha(0);
      sc.tweens.add({
        targets: d,
        x: x + px * side * out + ux * up,
        y: y + py * side * out + uy * up + 30,
        alpha: { from: 0.9, to: 0 },
        scale: 0.25,
        delay: t * R.shootMs,
        duration: 340 + Math.random() * 260,
        ease: 'Quad.Out',
        onComplete: () => d.setVisible(false),
      });
    }
    const nf = Math.round(this._flecks.length * share);
    for (let i = 0; i < nf; i++) {
      const f = this._flecks[i];
      sc.tweens.killTweensOf(f);
      const t0 = Math.random() * 0.55;
      const lat = (Math.random() * 2 - 1) * 0.8;
      const at = (t: number): Pt => ({
        x: m.x + ux * len * t + px * hw(t) * lat,
        y: m.y + uy * len * t + py * hw(t) * lat,
      });
      const a = at(t0);
      const b = at(Math.min(1, t0 + 0.35 + Math.random() * 0.25));
      f.setVisible(true)
        .setPosition(a.x, a.y)
        .setScale(0.4 + Math.random() * 0.6)
        .setAlpha(0);
      sc.tweens.add({
        targets: f,
        x: b.x,
        y: b.y,
        alpha: { from: 0.7, to: 0 },
        delay: t0 * R.shootMs + Math.random() * 120,
        duration: 380 + Math.random() * 200,
        ease: 'Sine.Out',
        onComplete: () => f.setVisible(false),
      });
    }
  }

  /** Foam bursts where the jet breaks and falls back, short and soft. */
  private _foam(c: Pt, angle: number, half: number, full: boolean): void {
    const n = full ? this._crest.length : Math.ceil(this._crest.length / 3);
    const px = -Math.sin(angle);
    const py = Math.cos(angle);
    for (let i = 0; i < n; i++) {
      const f = this._crest[i];
      this._scene.tweens.killTweensOf(f);
      const u = n === 1 ? 0 : -1 + (2 * i) / (n - 1);
      const x = c.x + px * half * u * 0.9;
      const y = c.y + py * half * u * 0.9;
      const big = full ? 1.1 + Math.random() * 0.9 : 0.7 + Math.random() * 0.5;
      f.setVisible(true)
        .setPosition(x, y)
        .setScale(big * 0.4)
        .setAlpha(0.6);
      this._scene.tweens.add({
        targets: f,
        x: x + (Math.random() - 0.5) * 50,
        y: y + 30 + Math.random() * 50,
        scale: big,
        alpha: 0,
        duration: 360 + Math.random() * 200,
        ease: 'Quad.Out',
        onComplete: () => f.setVisible(false),
      });
    }
  }

  destroy(): void {
    for (const list of [
      this._bodies,
      this._cores,
      this._ripples,
      this._drops,
      this._flecks,
      this._crest,
    ])
      list.forEach((o) => o.destroy());
    this._bloom.destroy();
    this._ring.destroy();
  }
}

/** `a` moved `k` of the way to `b`, per channel. */
export function mix(a: number, b: number, k: number): number {
  const ch = (s: number): number => {
    const x = (a >> s) & 255;
    return Math.round(x + (((b >> s) & 255) - x) * k) << s;
  };
  return ch(16) | ch(8) | ch(0);
}
