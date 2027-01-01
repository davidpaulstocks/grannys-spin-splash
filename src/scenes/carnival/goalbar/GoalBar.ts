/**
 * The one goal bar (owner, 2026-12-29): the freed friend's face in a small cage at the left end, a bar
 * that fills with every creature splashed, a counter ("7 / 20") and the cage's three padlocks as
 * milestones on the bar that crack open as they are passed. Pictures only, no words. The real state is
 * the story's lock progress and the padlocks broken (nothing about difficulty changes). Baked images and
 * a small pool of flying stars; a text only changes when the counter does.
 */

import Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { view } from '../../../utils/view';
import { leaderKey } from '../carnivalLoad';
import type { ScenePieces } from '../sceneHosts';
import { cageHeld } from '../purpose/signals';
import { pulseIncoming, withFull } from '../barfull/incoming';
import { GoalCount } from '../glasshud/GoalCount';
import { GoalPieces } from './GoalPieces';
import { BarEnd, FightEnd } from './BarEnd';
import { wholeSegment } from './barEndRules';
import { GB_KEYS, bakeBar, bakeParts, barKeys } from './goalbarArt';
import { GOALBAR as G } from './goalbar.data';
import { barLayout, type BarLayout } from './goalbarLayout';
import {
  barVisible,
  introFrame,
  isBigPiece,
  milestones,
  placeTint,
  segmentOf,
  sendsPiece,
  shownFill,
} from './goalbarRules';
import { goalProgress } from './goalbarState';
import { OnebarChest } from './OnebarChest';
import { WorldPips } from './WorldPips';
import { slotState } from './onebarState';

export class GoalBar {
  private readonly _root: Phaser.GameObjects.Container;
  private readonly _lay: BarLayout;
  private readonly _fill: Phaser.GameObjects.Image;
  private readonly _fillW: number;
  private readonly _locks: Phaser.GameObjects.Image[] = [];
  private readonly _face: Phaser.GameObjects.Image | null;
  private readonly _bars: Phaser.GameObjects.Image;
  private readonly _count: GoalCount;
  private readonly _pieces: GoalPieces;
  private readonly _chest: OnebarChest | null;
  /** The new win's pictures at the bar's end, and under his health in the fight (null with the padlocks). */
  private readonly _end: BarEnd | null;
  private readonly _fight: FightEnd | null;
  private readonly _pips: WorldPips;
  private readonly _seen = new WeakSet<object>();
  private readonly _tint: number;
  private readonly _cx: number;
  private readonly _cy: number;
  private _alpha = 0;
  private _shown = 0;
  private _broken = 0;
  private _bounce = 0;
  private _introMs = 0;
  private _introOn: boolean;

  constructor(
    private readonly _p: ScenePieces,
    firstEver: boolean,
  ) {
    const scene = _p.scene;
    const v = { left: view.left, right: view.right, top: view.top, portrait: view.portrait };
    const lay = barLayout(v);
    this._lay = lay;
    this._tint = placeTint(_p.placeId);
    this._introOn = firstEver && _p.placeId === 'garden';
    const w = Math.round(lay.bar.w);
    const h = lay.bar.h;
    this._fillW = w;
    bakeBar(scene, w, h);
    bakeParts(scene, lay.locks[0]?.px ?? 38, lay.face.d);
    const keys = barKeys(w, h);
    this._cx = lay.box.x + lay.box.w / 2;
    this._cy = lay.bar.y;
    const rel = (x: number): number => x - this._cx;
    const at = (
      img: Phaser.GameObjects.Image,
      x: number,
      y = lay.bar.y,
    ): Phaser.GameObjects.Image => img.setPosition(rel(x), y - this._cy).setScale(BAKED_SCALE);
    const back = at(scene.add.image(0, 0, keys.back), lay.bar.left + w / 2);
    this._fill = at(scene.add.image(0, 0, keys.fill), lay.bar.left + w / 2).setOrigin(0.5);
    const fillImg = this._fill;
    fillImg.setCrop(0, 0, 0, fillImg.frame.height);
    const disc = at(scene.add.image(0, 0, GB_KEYS.disc), lay.face.x, lay.face.y);
    const key = leaderKey(_p.placeId);
    const have = scene.textures.exists(key);
    this._face = have ? at(scene.add.image(0, 0, key), lay.face.x, lay.face.y) : null;
    if (this._face) {
      const f = this._face.frame;
      this._face.setScale((lay.face.d * 0.84) / Math.max(f.width, f.height));
    }
    this._bars = at(scene.add.image(0, 0, GB_KEYS.bars), lay.face.x, lay.face.y);
    for (const m of lay.locks)
      this._locks.push(at(scene.add.image(0, 0, GB_KEYS.lockShut), m.x, m.y));
    this._count = new GoalCount(scene, rel(lay.count.x), lay.count.y - lay.bar.y, lay.count.px);
    this._end = lay.end ? new BarEnd(_p, lay.end, this._cx, this._cy, lay.face.d) : null;
    this._fight = lay.end ? new FightEnd(_p, lay.face.d) : null;
    this._root = scene.add
      .container(this._cx, this._cy, [
        back,
        fillImg,
        ...(this._end?.parts ?? []),
        disc,
        ...(this._face ? [this._face] : []),
        this._bars,
        ...this._locks,
        this._count.root,
      ])
      .setDepth(G.depth)
      .setAlpha(0)
      .setVisible(false);
    this._pips = new WorldPips(scene, _p.placeId);
    this._pieces = new GoalPieces(scene, this._tint);
    this._chest = lay.slot ? new OnebarChest(scene, lay.slot) : null;
    this._tickLocks(0);
  }

  /** Where the fill's head is in the world (where a flying piece lands). */
  private _head(): { x: number; y: number } {
    const s = this._root.scaleX;
    const lx = this._lay.bar.left - this._cx + this._fillW * this._shown;
    return { x: this._root.x + lx * s, y: this._root.y };
  }

  /** One frame, real ms. */
  update(dtMs: number, mode: 'play' | 'results'): void {
    const p = this._p;
    const arc = p.arc();
    const cage = p.cage();
    const on =
      !!arc &&
      barVisible({
        caged: arc.isCaged,
        held: cageHeld(p.scene),
        finale: cage?.active ?? false,
        boss: p.boss() !== null,
        playing: mode === 'play',
      });
    this._alpha = Math.max(
      0,
      Math.min(1, this._alpha + ((on ? 1 : 0) - this._alpha) * Math.min(1, dtMs / G.fadeMs)),
    );
    const vis = this._alpha > 0.02;
    this._root.setVisible(vis).setAlpha(this._alpha);
    this._pips.show(this._alpha);
    this._chest?.update(dtMs, this._chestPose(), this._alpha);
    this._fight?.update(dtMs);
    if (!vis || !arc) {
      this._pieces.hide();
      return;
    }
    const { progress, round } = goalProgress();
    this._end?.update();
    const seg = this._end
      ? wholeSegment(progress, round)
      : withFull(segmentOf(progress, round, arc.broken), progress, round);
    if (this._introOn && on) {
      this._intro(dtMs);
      return;
    }
    this._pose(0);
    this._shown = shownFill(this._shown, seg.fill, dtMs);
    this._setFill(this._shown);
    this._count.set(seg.hits, seg.goal);
    this._count.update(dtMs);
    if (seg.broken > this._broken) this._crack(seg.broken);
    this._broken = seg.broken;
    this._tickLocks(seg.broken);
    this._spot();
    this._fly(dtMs);
    this._bounce = Math.max(
      0,
      this._bounce - this._bounce * Math.min(1, (G.bounce.decay * dtMs) / 1000),
    );
    this._root.setScale(1 + this._bounce * 0.12, 1 + this._bounce);
    pulseIncoming(this._root, this._locks[2], progress, round, this._p.scene.time.now);
  }

  /** Where the chest stands now, relative to its resting place (the lesson moves and scales the bar). */
  private _chestPose(): { dx: number; dy: number; s: number } {
    const r = this._root;
    const s = r.scaleX;
    return { dx: r.x - this._cx * s, dy: r.y - this._cy * s, s };
  }

  /** Every creature splashed this frame sends a star in the singer's colour to the bar. */
  private _spot(): void {
    for (const t of this._p.field().list) {
      if (t.state === 'live' || this._seen.has(t)) continue;
      this._seen.add(t);
      if (!sendsPiece(t.def.kind)) continue;
      this._pieces.launch(t.x, t.y, isBigPiece(t.def.kind) ? G.pieces.big : G.pieces.small);
    }
  }

  private _fly(dtMs: number): void {
    if (this._pieces.fly(dtMs, this._head()) > 0) this._bounce = G.bounce.add;
  }

  private _setFill(f: number): void {
    const fr = this._fill.frame;
    this._fill.setCrop(0, 0, Math.max(0, fr.width * Math.min(1, f)), fr.height);
  }

  /** Padlocks passed are open (a milestone shows shut until its padlock breaks). */
  private _tickLocks(broken: number): void {
    this._locks.forEach((l, i) =>
      l
        .setTexture(i < broken ? GB_KEYS.lockOpen : GB_KEYS.lockShut)
        .setAlpha(i < broken ? 0.55 : 1),
    );
  }

  /** A padlock has just broken: it swells and settles, the bar bounces. */
  private _crack(broken: number): void {
    const l = this._locks[broken - 1];
    if (!l) return;
    this._bounce = G.bounce.add * 2;
    slotState.hops += 1;
    this._p.scene.tweens.add({
      targets: l,
      scale: { from: BAKED_SCALE * 2.2, to: BAKED_SCALE },
      duration: G.crackMs,
      ease: 'Back.Out',
    });
  }

  /** The bar held big in the middle of the screen's top, so the picture lesson reads. */
  private _pose(held: number): void {
    const s = 1 + (G.intro.scale - 1) * held;
    const cx = (view.left + view.right) / 2;
    this._root.setPosition(this._cx + (cx - this._cx) * held, this._cy + 70 * held).setScale(s);
  }

  /** The first-ever picture lesson: a creature is splashed, a star flies to the bar, the bar fills, the cage opens. */
  private _intro(dtMs: number): void {
    this._introMs += dtMs;
    slotState.hold = true;
    const f = introFrame(this._introMs);
    this._pose(f.held);
    this._shown = f.demo * (milestones()[2] ?? 1);
    this._setFill(this._shown);
    this._count.set(0, 0);
    this._bars.setAlpha(f.open ? 0 : 1);
    this._tickLocks(f.open ? G.locks : Math.floor(f.demo * G.locks));
    const lay = this._lay;
    const s = this._root.scaleX;
    const src = { x: this._root.x, y: this._root.y + 110 * s + lay.bar.h };
    const due = Math.floor(f.demo * G.intro.pieces * 2.2);
    if (due > this._sent) {
      this._sent = due;
      this._pieces.launch(src.x, src.y, G.pieces.big);
    }
    this._fly(dtMs);
    this._bounce = Math.max(
      0,
      this._bounce - this._bounce * Math.min(1, (G.bounce.decay * dtMs) / 1000),
    );
    if (f.done) {
      this._introOn = false;
      slotState.hold = false;
      this._shown = 0;
      this._bars.setAlpha(1);
      this._pose(0);
    }
  }

  private _sent = 0;

  destroy(): void {
    this._chest?.destroy();
    this._fight?.destroy();
    this._root.destroy();
    this._pips.destroy();
    this._pieces.destroy();
  }
}
