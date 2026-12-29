/**
 * GOLDEN FRENZY, seen and played: for six seconds every throw is also a small golden blast (three gold
 * streaks and a wide splash where it lands, `charge/runBlast` with the frenzy's own pop cap and pay);
 * the launcher glows gold, a ring of gold beads round it drains away with the time, the screen's edges
 * glow gold and sparkles rise round Granny; then it all fades gently. Run on the scene's update, so a
 * pause stops it where it is. Pictures pooled, nothing drawn per frame.
 */

import { oneBombNow } from '../onebomb/onebombRules';
import Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { view } from '../../../utils/view';
import { BlastFx } from '../charge/BlastFx';
import { runBlast } from '../charge/blastHost';
import { blastShape } from '../charge/chargeRules';
import type { ScenePieces } from '../sceneHosts';
import { GOLD_ART } from './goldenArt';
import { FRENZY } from './golden.data';
import { frenzyChainAdd, frenzyPopScale } from './goldenRules';
import { frenzyEndSound } from './goldenSound';

type Img = Phaser.GameObjects.Image;
const DEPTH = 11.6;
/** In front of the launcher (the rig stands at 40). */
const FRONT = 40.5;
const RING_PX = 92;
const EDGE_PX = 110;
const AURA_EVERY_MS = 110;

export class GoldenFrenzy {
  private readonly _blast: BlastFx;
  private readonly _glow: Img;
  private readonly _beads: Img[] = [];
  private readonly _edges: Img[] = [];
  private readonly _aura: Img[] = [];
  private readonly _flecks: Img[] = [];
  private _fleckNext = 0;
  private _left = 0;
  private _ms = 0;
  private _pops = 0;
  private _auraAt = 0;
  private _auraNext = 0;
  private _shown = 0;
  /** Blast pops this frenzy (debug read-out). */
  popsMade = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _p: () => ScenePieces,
  ) {
    this._blast = new BlastFx(_scene);
    const ADD = Phaser.BlendModes.ADD;
    this._glow = _scene.add.image(0, 0, GOLD_ART.glow).setDepth(DEPTH).setBlendMode(ADD);
    const light = lightFx();
    const nb = light ? FRENZY.beads[1] : FRENZY.beads[0];
    for (let i = 0; i < nb; i++)
      this._beads.push(_scene.add.image(0, 0, GOLD_ART.bead).setDepth(FRONT));
    for (let i = 0; i < 4; i++)
      this._edges.push(_scene.add.image(0, 0, GOLD_ART.edge).setDepth(40).setBlendMode(ADD));
    const na = light ? FRENZY.aura[1] : FRENZY.aura[0];
    for (let i = 0; i < na; i++)
      this._aura.push(
        _scene.add
          .image(0, 0, GOLD_ART.sparkle)
          .setDepth(FRONT - 0.1)
          .setBlendMode(ADD),
      );
    for (let i = 0; i < (light ? 6 : 12); i++)
      this._flecks.push(
        _scene.add
          .image(0, 0, GOLD_ART.sparkle)
          .setDepth(DEPTH + 0.3)
          .setBlendMode(ADD),
      );
    this._hideAll();
  }

  /** Running now. */
  get active(): boolean {
    return this._left > 0;
  }

  /** Ms left. */
  get leftMs(): number {
    return this._left;
  }

  /** Starts it (a flash of gold, everything shown). */
  start(): void {
    this._left = FRENZY.ms;
    this._ms = 0;
    this._pops = 0;
    this.popsMade = 0;
    this._shown = this._beads.length;
    this._beads.forEach((b) => b.setVisible(true).setAlpha(1).setScale(0.9));
    for (const e of this._edges) e.setVisible(true);
    this._glow.setVisible(true);
    this._layEdges(0);
  }

  /** Ends it now with the gentle fade (`quiet`: no end chime, e.g. the boss arrived). */
  end(quiet = false): void {
    if (this._left <= 0) return;
    this._left = Math.min(this._left, FRENZY.fadeMs);
    if (quiet) this._left = Math.min(this._left, 250);
  }

  /** A throw at (ax, ay): a golden blast along it. */
  throwAt(ax: number, ay: number): void {
    // One bomb a throw: no blast goes with it; its hits pay golden instead (`onebomb/onePay.ts`).
    if (this._left <= FRENZY.fadeMs * 0.5 || oneBombNow()) return;
    const p = this._p();
    const host = p.fire().host;
    const m = host.muzzle();
    const angle = Math.atan2(ay - m.y, ax - m.x);
    const dist = Math.hypot(ax - m.x, ay - m.y);
    const s = blastShape(FRENZY.blastShare, dist, m.y - view.top, view.width, view.height);
    if (!s) return;
    const shape = { ...s, bossShare: 0 };
    this._blast.play(m, angle, shape, FRENZY.tint);
    const from = this._pops;
    const n = runBlast(p, { muzzle: m, angle, shape, things: host.hittables() }, () => undefined, {
      max: FRENZY.popsPerThrow,
      payScale: (i) => frenzyPopScale(from + i),
      chainAdd: frenzyChainAdd(from),
      boss: false,
    });
    this._pops += n;
    this.popsMade += n;
    this._goldTrail(m.x, m.y, angle, shape.length);
    const end = {
      x: m.x + Math.cos(angle) * shape.length,
      y: m.y + Math.sin(angle) * shape.length,
    };
    p.fx().ring(end.x, end.y, 1.2, FRENZY.tint);
  }

  /** Gold sparkles bursting along the blast as it shoots up: it reads as gold, not water. */
  private _goldTrail(x: number, y: number, angle: number, len: number): void {
    const n = Math.min(this._flecks.length, lightFx() ? 3 : 6);
    for (let i = 0; i < n; i++) {
      const s = this._flecks[this._fleckNext++ % this._flecks.length];
      if (!s) continue;
      const t = (i + 0.5 + Math.random() * 0.5) / n;
      const lat = (Math.random() - 0.5) * 50;
      const sx = x + Math.cos(angle) * len * t - Math.sin(angle) * lat;
      const sy = y + Math.sin(angle) * len * t + Math.cos(angle) * lat;
      this._scene.tweens.killTweensOf(s);
      s.setVisible(true).setPosition(sx, sy).setScale(0.1).setAlpha(1).setAngle(0);
      this._scene.tweens.add({
        targets: s,
        scale: { from: 0.95, to: 0.05 },
        angle: 90,
        alpha: 0,
        delay: t * 140,
        duration: 420,
        ease: 'Quad.Out',
        onComplete: () => s.setVisible(false),
      });
    }
  }

  /** One frame of `dt` ms. */
  update(dt: number): void {
    if (this._left <= 0) return;
    const wasFading = this._left <= FRENZY.fadeMs;
    this._left -= dt;
    this._ms += dt;
    if (this._left <= 0) {
      this._left = 0;
      this._hideAll();
      return;
    }
    if (!wasFading && this._left <= FRENZY.fadeMs) frenzyEndSound();
    const fade = Math.min(1, this._left / FRENZY.fadeMs);
    const p = this._p();
    const m = p.fire().host.muzzle();
    const beat = 0.5 + 0.5 * Math.sin(this._ms / 120);
    // The first moment swells (the edges and the launcher's glow), then settles: no full-screen flash.
    const swell = Math.max(0, 1 - this._ms / 450);
    this._glow
      .setPosition(m.x, m.y)
      .setScale((2.2 + 0.4 * beat + 1.6 * swell) * 1.2)
      .setAlpha(0.75 * fade);
    this._ringAt(m.x, m.y, fade);
    this._layEdges(beat + swell * 3, fade);
    this._spark(m.x, m.y, fade);
  }

  private _ringAt(x: number, y: number, fade: number): void {
    const n = this._beads.length;
    const keep = Math.ceil(
      (n * Math.max(0, this._left - FRENZY.fadeMs)) / (FRENZY.ms - FRENZY.fadeMs),
    );
    const spin = this._ms / 1400;
    this._beads.forEach((b, i) => {
      // The ring is drawn clockwise from the top; it drains from its end back to the top.
      const a = -Math.PI / 2 + (i / n) * Math.PI * 2 + spin * 0.15;
      b.setPosition(x + Math.cos(a) * RING_PX, y + Math.sin(a) * RING_PX * 0.62);
      b.setAlpha(fade);
    });
    while (this._shown > keep && this._shown > 0) {
      const b = this._beads[--this._shown];
      if (!b) break;
      this._scene.tweens.add({
        targets: b,
        scale: 1.6,
        alpha: 0,
        duration: 220,
        ease: 'Quad.Out',
        onComplete: () => b.setVisible(false),
      });
    }
  }

  private _layEdges(beat: number, fade = 1): void {
    const a = (0.32 + 0.18 * beat) * fade;
    const [top, bottom, left, right] = this._edges;
    const w = view.width;
    const h = view.height;
    top?.setPosition(view.centreX, view.top).setOrigin(0.5, 0).setRotation(0);
    top?.setDisplaySize(w, EDGE_PX).setAlpha(a);
    bottom?.setPosition(view.centreX, view.bottom).setOrigin(0.5, 0).setRotation(Math.PI);
    bottom?.setDisplaySize(w, EDGE_PX).setAlpha(a);
    left
      ?.setPosition(view.left, view.centreY)
      .setOrigin(0.5, 0)
      .setRotation(-Math.PI / 2);
    left?.setDisplaySize(h, EDGE_PX).setAlpha(a);
    right
      ?.setPosition(view.right, view.centreY)
      .setOrigin(0.5, 0)
      .setRotation(Math.PI / 2);
    right?.setDisplaySize(h, EDGE_PX).setAlpha(a);
  }

  /** A sparkle rising round the launcher and Granny's hands. */
  private _spark(x: number, y: number, fade: number): void {
    if (this._ms < this._auraAt || this._aura.length === 0 || fade < 0.4) return;
    this._auraAt = this._ms + AURA_EVERY_MS;
    const s = this._aura[this._auraNext++ % this._aura.length];
    if (!s) return;
    const a = Math.random() * Math.PI * 2;
    const sx = x + Math.cos(a) * RING_PX * 1.15;
    const sy = y + Math.sin(a) * RING_PX * 0.7 + 30;
    this._scene.tweens.killTweensOf(s);
    s.setVisible(true).setPosition(sx, sy).setScale(0.2).setAlpha(1).setAngle(0);
    this._scene.tweens.add({
      targets: s,
      y: sy - 70 - Math.random() * 50,
      scale: { from: 0.55, to: 0.05 },
      angle: 120,
      alpha: 0,
      duration: 700,
      ease: 'Sine.Out',
      onComplete: () => s.setVisible(false),
    });
  }

  private _hideAll(): void {
    for (const o of [this._glow, ...this._beads, ...this._edges, ...this._aura, ...this._flecks]) {
      this._scene.tweens.killTweensOf(o);
      o.setVisible(false);
    }
  }

  destroy(): void {
    this._hideAll();
    for (const o of [this._glow, ...this._beads, ...this._edges, ...this._aura, ...this._flecks])
      o.destroy();
    this._blast.destroy();
  }
}
