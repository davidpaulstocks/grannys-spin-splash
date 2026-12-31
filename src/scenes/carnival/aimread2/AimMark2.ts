/**
 * The joined aim marker, the one cue of a pull: a big ring on the lawn at the landing depth, a tall
 * faint column rising from it to the true aim point (its length is the height), a bold ring at the top
 * (the hit point; the bomb ghost sits inside it), the bomb's own arc as bold dots that shrink with
 * distance, and a thick ring on the creature the aim is on (faint ones on the nearest two others).
 * Baked pictures in small pools; nothing is traced per frame.
 */

import Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { setDebugHook } from '../../../utils/debugHook';
import { cueState, fadeStep } from '../depthcue/cueRules';
import type { Landing } from '../depthfire/DepthFire';
import { lawnY, type Lawn } from '../depthfire/depthFireRules';
import { activeDuel } from '../duel/duelSeam';
import { heatHook } from '../meterheat/heatHook';
import { mouseFixing, ringLimits } from '../mousefix/mousefixRules';
import { aimFeed } from './aimFeed';
import { bakeAim2, RING_SHARE } from './aim2Art';
import { arcDots, columnOf, pickHighlights, ringHalves, type Seen } from './aim2Rules';
import { AIM2 } from './aimread2.data';

const TINT = { calm: 0xffffff, hot: COLOUR.heatOrange, ready: COLOUR.sunnyGold } as const;

interface FieldLike {
  readonly list: readonly {
    x: number;
    y: number;
    hitRadius: number;
    state: string;
    isBoss?: boolean;
    def: { kind: string };
  }[];
}

export class AimMark2 {
  private readonly _top: Phaser.GameObjects.Image;
  private readonly _lawn: Phaser.GameObjects.Image;
  private readonly _col: Phaser.GameObjects.Image;
  private readonly _dots: Phaser.GameObjects.Image[] = [];
  private readonly _strong: Phaser.GameObjects.Image[] = [];
  private readonly _faint: Phaser.GameObjects.Image[] = [];
  private _share = 0;
  private _last = 0;
  private _seen: Record<string, unknown> = {};

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _power: () => number,
  ) {
    bakeAim2(_scene);
    const add = (key: string, d: number): Phaser.GameObjects.Image =>
      _scene.add.image(0, 0, key).setDepth(d).setVisible(false);
    this._col = add(AIM2.keys.column, AIM2.depth - 0.06).setOrigin(0.5, 1);
    this._lawn = add(AIM2.keys.lawn, AIM2.depth - 0.04).setScale(BAKED_SCALE);
    this._top = add(AIM2.keys.top, AIM2.depth).setScale(BAKED_SCALE);
    for (let i = 0; i < AIM2.dotMax; i++)
      this._dots.push(add(AIM2.keys.dot, AIM2.depth - 0.02).setScale(BAKED_SCALE));
    for (let i = 0; i < AIM2.strongMax; i++)
      this._strong.push(add(AIM2.keys.strong, AIM2.highlightDepth).setScale(BAKED_SCALE));
    for (let i = 0; i < AIM2.faintMax; i++)
      this._faint.push(add(AIM2.keys.faint, AIM2.highlightDepth - 0.02).setScale(BAKED_SCALE));
    aimFeed.owns = true;
    setDebugHook('__aim2Debug', () => ({ ...this._seen, share: this._share }));
  }

  /** One frame: the landing the plan noted (null: none). */
  show(at: Landing | null, lawn: Lawn): void {
    const now = this._scene.time.now;
    const dt = Math.min(100, now - this._last);
    this._last = now;
    this._share = fadeStep(this._share, !!at, dt);
    if (!at || this._share <= 0) return this._hide();
    const power = this._power();
    const tint = heatHook.colour ?? TINT[cueState(at.locked, power)];
    const w = LOW_POWER ? 0 : Math.sin((Math.PI * 2 * now) / AIM2.breathMs);
    const a = AIM2.alpha * this._share;
    const half = ringHalves(at.splash, at.u);
    const ground = lawnY(at.u, lawn);
    // The duel's one ring on him says he is open: aiming at him adds none, on him or on the grass before him.
    const onHim = !!activeDuel() && aimFeed.locks.some((l) => l.boss);
    const col = columnOf({ x: at.x, y: at.y }, ground, half.top);
    this._seen = { x: at.x, y: at.y, ground, length: col.length, top: half.top, locked: at.locked };

    this._lawn
      .setVisible(!onHim)
      .setPosition(at.x, ground)
      .setScale((half.lawn / AIM2.lawnBakePx) * BAKED_SCALE * (1 + AIM2.breath * 0.6 * w))
      .setTint(tint)
      .setAlpha(a);
    const cv = !onHim && col.column > 0.01;
    this._col
      .setVisible(cv)
      .setPosition(at.x, ground)
      .setDisplaySize(col.width, Math.max(1, col.length))
      .setTint(tint)
      .setAlpha(a * col.column * (1 + AIM2.columnPulse * w * 0.5));
    const tv = !at.locked && col.top > 0.01;
    this._top
      .setVisible(tv)
      .setPosition(at.x, at.y)
      .setScale((half.top / AIM2.topBakePx) * BAKED_SCALE * (1 + AIM2.breath * w))
      .setTint(tint)
      .setAlpha(a * col.top);

    this._arc(tint, now, a, at.locked ? 0 : half.top);
    this._creatures(at, now, a);
  }

  private _arc(tint: number, now: number, a: number, topHalf: number): void {
    const gap = LOW_POWER ? AIM2.dotGapLow : AIM2.dotGapPx;
    const march = LOW_POWER ? 0 : (now / 1000) * AIM2.marchPxS;
    const end = topHalf + AIM2.dotEndGapPx;
    const dots = arcDots(
      aimFeed.points,
      gap,
      march,
      AIM2.dotMax,
      AIM2.dotStartPx,
      Math.max(30, end),
    );
    this._dots.forEach((d, i) => {
      const p = dots[i];
      if (!p) return void d.setVisible(false);
      d.setVisible(true)
        .setPosition(p.x, p.y)
        .setScale((p.r / AIM2.dotBake) * BAKED_SCALE)
        .setTint(tint)
        .setAlpha(p.a * a);
    });
  }

  private _creatures(at: Landing, now: number, a: number): void {
    const aimed: Seen[] = aimFeed.locks
      .filter((l) => !(l.boss && activeDuel()))
      .map((l) => ({ x: l.seenX, y: l.seenY, half: l.half }));
    const list = (this._scene as unknown as { _field?: FieldLike })._field?.list ?? [];
    const crowd: Seen[] = [];
    for (const t of list)
      if (t.state === 'live' && !t.isBoss && t.def.kind !== 'singer')
        crowd.push({ x: t.x, y: t.y, half: t.hitRadius });
    const { strong, faint } = pickHighlights({ x: at.x, y: at.y }, aimed, crowd);
    this._seen.strong = strong.map((s) => [Math.round(s.x), Math.round(s.y)]);
    this._seen.locks = aimFeed.locks.map((l) => l.id);
    // A bare mouse (nothing pressed) wears one ring, on the creature under it: no others.
    const lim = ringLimits(
      { strong: AIM2.strongMax, faint: LOW_POWER ? 1 : AIM2.faintMax },
      mouseFixing(),
      this._scene.input.activePointer.isDown,
    );
    const pulse = LOW_POWER
      ? 1
      : 1 + AIM2.strongPulse * Math.sin((Math.PI * 2 * now) / AIM2.breathMs);
    const place = (
      img: Phaser.GameObjects.Image,
      s: Seen | undefined,
      pad: number,
      alpha: number,
      tint: number,
      k: number,
    ): void => {
      if (!s) return void img.setVisible(false);
      img
        .setVisible(true)
        .setPosition(s.x, s.y)
        .setScale(((s.half * pad) / (AIM2.strongBake * RING_SHARE)) * BAKED_SCALE * k)
        .setTint(tint)
        .setAlpha(alpha);
    };
    this._strong.forEach((img, i) =>
      place(
        img,
        i < lim.strong ? strong[i] : undefined,
        AIM2.strongPad,
        a,
        COLOUR.sunnyGold,
        pulse,
      ),
    );
    const faintMax = lim.faint;
    this._faint.forEach((img, i) =>
      place(
        img,
        i < faintMax ? faint[i] : undefined,
        AIM2.faintPad,
        AIM2.faintAlpha * this._share,
        0xffffff,
        1,
      ),
    );
  }

  private _hide(): void {
    this._top.setVisible(false);
    this._lawn.setVisible(false);
    this._col.setVisible(false);
    for (const d of this._dots) d.setVisible(false);
    for (const s of this._strong) s.setVisible(false);
    for (const f of this._faint) f.setVisible(false);
  }

  destroy(): void {
    aimFeed.owns = false;
    for (const o of [
      this._top,
      this._lawn,
      this._col,
      ...this._dots,
      ...this._strong,
      ...this._faint,
    ])
      o.destroy();
  }
}
