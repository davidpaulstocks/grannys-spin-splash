/**
 * The conga line: six to eight copies of one of the place's creatures, each in a party hat (the leader in
 * a gold crown), snaking across the field on a wave, hopping on the band's beat and swaying in turn, with
 * a kick on every fourth beat. Not hostile. Popping one pops it with a "boing" and the rest cheer;
 * popping the leader sets off the big explosion (the director pays). Missed, it dances off the far side,
 * each member leaving a puff of confetti. Moved by the scene's update, so it stops with it.
 */

import Phaser from 'phaser';

import { view } from '../../../utils/view';
import type { Hittable } from '../controls/fire.types';
import { CONGA, CONGA_ID_BASE } from './surprise.data';
import { SURPRISE_ART } from './surpriseArt';
import { congaAt, congaDance, congaDone, type CongaPath, type Pt } from './surpriseRules';
import { featUsed } from '../../../systems/funnelFeat';

type Img = Phaser.GameObjects.Image;

interface Member {
  readonly i: number;
  readonly body: Img;
  readonly hat: Img;
  readonly hit: Hittable;
  popped: boolean;
  left: boolean;
  cheer: number;
}

export class Conga {
  private readonly _m: Member[] = [];
  private _ms = 0;
  private _scale = 1;
  private _gone = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    key: string,
    frame: string | number | undefined,
    size: number,
    heightPx: number,
    private readonly _path: CongaPath,
    private readonly _bpm: number,
    private readonly _onPop: (i: number, x: number, y: number) => void,
    private readonly _onLeave: (x: number, y: number) => void,
  ) {
    for (let i = 0; i < size; i++) {
      const body = _scene.add.image(0, 0, key, frame).setDepth(CONGA.depth - i * 0.001);
      this._scale = heightPx / Math.max(1, body.height);
      body.setScale(this._scale).setFlipX(_path.dir < 0);
      const lead = i === 0;
      const hat = _scene.add
        .image(0, 0, lead ? SURPRISE_ART.crown : SURPRISE_ART.hat)
        .setDepth(CONGA.depth + 0.01 - i * 0.001)
        .setScale((heightPx * (lead ? 0.5 : 0.42)) / 64);
      const hit: Hittable = {
        id: CONGA_ID_BASE - i,
        kind: 'prop',
        x: -9999,
        y: -9999,
        r: heightPx * CONGA.hitShare,
        ref: { hitAt: (x: number, y: number) => this._struck(i, x, y) },
      };
      this._m.push({ i, body, hat, hit, popped: false, left: false, cheer: 0 });
    }
    this._place();
  }

  /** Ms into the crossing. */
  get ms(): number {
    return this._ms;
  }

  /** Everyone popped or gone. */
  get done(): boolean {
    return this._gone;
  }

  /** What the water can reach: the members still dancing and on screen. */
  hittables(): Hittable[] {
    return this._m.filter((m) => !m.popped && !m.left && m.body.visible).map((m) => m.hit);
  }

  /** Members still dancing (not popped, not gone), the leader first if he is. */
  dancing(): { i: number; at: Pt }[] {
    return this._m
      .filter((m) => !m.popped && !m.left)
      .map((m) => ({ i: m.i, at: { x: m.body.x, y: m.body.y } }));
  }

  /** The leader is still in line. */
  get leaderIn(): boolean {
    const l = this._m[0];
    return !!l && !l.popped && !l.left;
  }

  /** One frame of `dt` ms. */
  update(dt: number): void {
    if (this._gone) return;
    this._ms += dt;
    this._place();
    if (congaDone(this._ms) || this._m.every((m) => m.popped || m.left)) this._gone = true;
  }

  private _place(): void {
    const beats = (this._ms / 60_000) * this._bpm;
    for (const m of this._m) {
      if (m.popped || m.left) continue;
      const p = congaAt(this._path, m.i, this._ms);
      const d = congaDance(m.i, beats);
      m.cheer = Math.max(0, m.cheer - 0.05);
      const lift = Math.sin(m.cheer * Math.PI) * CONGA.cheerPx;
      const y = p.y - d.hop - lift;
      m.body.setPosition(p.x, y).setRotation(d.sway);
      const h = m.body.displayHeight;
      const lean = d.sway;
      m.hat
        .setPosition(p.x + Math.sin(lean) * h * 0.46, y - Math.cos(lean) * h * 0.46)
        .setRotation(lean * 1.4);
      m.hit.x = p.x;
      m.hit.y = y;
      // On screen once it has entered; gone (with a puff) once it is past the far side.
      const past = this._path.dir > 0 ? p.x > view.right + h : p.x < view.left - h;
      const shown = this._path.dir > 0 ? p.x > view.left - h : p.x < view.right + h;
      if (past) {
        m.left = true;
        this._onLeave(this._path.dir > 0 ? view.right - 20 : view.left + 20, y);
      }
      m.body.setVisible(shown && !past);
      m.hat.setVisible(shown && !past);
    }
  }

  private _struck(i: number, x: number, y: number): void {
    const m = this._m[i];
    if (!m || m.popped || m.left) return;
    this.pop(i);
    this._onPop(i, x, y);
  }

  /** Pops member `i` (no pay: the director pays): it bursts, its hat flies off, the rest cheer. */
  pop(i: number): void {
    const m = this._m[i];
    if (!m || m.popped || m.left) return;
    m.popped = true;
    featUsed('conga');
    const s = this._scene;
    s.tweens.add({
      targets: m.body,
      scale: this._scale * 1.5,
      alpha: 0,
      duration: 160,
      ease: 'Quad.Out',
      onComplete: () => m.body.setVisible(false),
    });
    s.tweens.add({
      targets: m.hat,
      y: m.hat.y - 90,
      angle: m.hat.angle + (i % 2 === 0 ? 260 : -260),
      alpha: 0,
      duration: 620,
      ease: 'Quad.Out',
      onComplete: () => m.hat.setVisible(false),
    });
    for (const o of this._m) if (!o.popped && !o.left) o.cheer = 1;
  }

  /** The line leaves at once (the boss or a big moment took the stage): each member puffs away. */
  scatter(): void {
    for (const m of this._m) {
      if (m.popped || m.left) continue;
      m.left = true;
      if (m.body.visible) this._onLeave(m.body.x, m.body.y);
      this._scene.tweens.add({
        targets: [m.body, m.hat],
        alpha: 0,
        y: '-=40',
        duration: 260,
        onComplete: () => {
          m.body.setVisible(false);
          m.hat.setVisible(false);
        },
      });
    }
    this._gone = true;
  }

  destroy(): void {
    for (const m of this._m) {
      this._scene.tweens.killTweensOf([m.body, m.hat]);
      m.body.destroy();
      m.hat.destroy();
    }
  }
}
