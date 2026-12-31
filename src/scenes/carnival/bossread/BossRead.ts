/**
 * The boss shows what you did: a painted star stamped where he was hit, a knock back along the throw, a
 * piece of him that comes off with each whole heart, and the last blow's impact frame, hold and slow
 * motion. Looks and time only: what a hit takes is decided before it gets here (`CarnivalBoss.hit`).
 */

import type Phaser from 'phaser';

import { feelTier } from '../../../systems/feelTier';
import { screenPunch } from '../../../systems/screenPunch';
import { BAKED_SCALE } from '../../../utils/bake';
import { view } from '../../../utils/view';
import type { BossHit } from '../bosshit/bossHitShow';
import { ART } from '../carnivalArt';
import type { CarnivalBoss } from '../CarnivalBoss';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalState } from '../carnivalState';
import { BOSS_PIECES, FX_ART, type FxArt } from '../hitfeel/fxArt.data';
import { frameNow, hitfeelOn } from '../hitfeel/hitState';
import { shotPlace, withShot } from '../impact/hitFreezeRules';
import { BigBlow } from '../scarebig/BigBlow';
import { BIG_BLOW } from '../scarebig/scareBig.data';
import { heavyNow, mayBeHeavy } from '../scarebig/heavyBlow';
import { blowNow } from '../duel/window/openNow';
import { SHUT_BLOW } from '../duel/window/window.data';
import { bossRead } from './bossReadOn';
import { HEART_BLOW, LAST_BLOW, PIECE, RECOIL, STAMP } from './bossread.data';
import {
  blowOf,
  coverPx,
  lastBlowFor,
  pieceAt,
  recoilAt,
  stampPose,
  stampPx,
  type Pt,
} from './bossReadRules';

interface Piece {
  readonly img: Phaser.GameObjects.Image;
  at: number;
  from: Pt;
  side: number;
  on: boolean;
}

export interface BossReadHost {
  readonly state: Pick<CarnivalState, 'freezeMs' | 'slowMs'>;
  readonly placeId: string;
  boss(): CarnivalBoss | null;
  fx(): CarnivalFx;
}

export class BossRead {
  private readonly _stamp: Phaser.GameObjects.Image;
  private readonly _frame: Phaser.GameObjects.Image;
  private readonly _pieces: Piece[];
  private _boss: CarnivalBoss | null = null;
  /** The heavy blow (`scarebig/`) where there can be one, and whether the last hit was one (null: an ordinary one). */
  private readonly _heavy: BigBlow | null;
  private _big: BigBlow | null = null;
  /** The last hit was one on a villain who is shut (`duel/`): it shows small. */
  private _small = false;
  private _share = 1;
  private _stampAt = -Infinity;
  private _stampPx = 0;
  /** The last throw's way, and when he is let go of its hold. */
  private _way: Pt = { x: 0, y: -1 };
  private _freeAt = -Infinity;
  private _cut = 0;
  private _last: { at: number; holdMs: number; slowMs: number; told: boolean } | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _h: BossReadHost,
  ) {
    const mk = (key: string, depth: number): Phaser.GameObjects.Image =>
      _scene.add.image(0, 0, key).setDepth(depth).setVisible(false);
    this._stamp = mk(ART.spark, STAMP.depth);
    this._frame = mk(ART.white, LAST_BLOW.depth);
    this._pieces = Array.from({ length: PIECE.pool }, () => ({
      img: mk(ART.peg, PIECE.depth),
      at: 0,
      from: { x: 0, y: 0 },
      side: 1,
      on: false,
    }));
    this._heavy = mayBeHeavy(_h.placeId) ? new BigBlow(_scene, _h.state, () => _h.fx()) : null;
  }

  private get _art(): FxArt | undefined {
    return BOSS_PIECES[this._h.placeId];
  }

  /** A boss has come: his pictures are fetched behind his entrance, and his looks take the knock. */
  private _meet(boss: CarnivalBoss): void {
    this._share = 1;
    this._cut = 0;
    this._last = null;
    this._freeAt = -Infinity;
    this._fetch();
    const t = boss.target;
    const was = t.onPlace;
    t.onPlace = (img) => {
      was?.(img);
      const big = this._big !== null;
      const since = performance.now() - this._freeAt;
      const k = recoilAt(big ? since / BIG_BLOW.recoilSlow : since);
      const far = RECOIL.px * (big ? BIG_BLOW.recoil : this._small ? SHUT_BLOW.recoil : 1);
      if (k <= 0) return;
      img.x += this._way.x * far * k;
      img.y += this._way.y * far * k;
      const s = 1 - RECOIL.smaller * k;
      img.setScale(img.scaleX * s, img.scaleY * s);
    };
  }

  private _fetch(): void {
    const load = this._scene.load;
    const want = [FX_ART.spark, FX_ART.impact, ...(this._art ? [this._art] : [])].filter(
      (a) => !this._scene.textures.exists(a.key),
    );
    for (const a of want)
      load.spritesheet(a.key, a.path, { frameWidth: a.frameWidth, frameHeight: a.frameHeight });
    if (want.length > 0) load.start();
  }

  private _painted(a: FxArt | undefined): a is FxArt {
    return !!a && this._scene.textures.exists(a.key);
  }

  /** A hit on him that counts: `strike` is the blow itself (his white, his squash, his hold), whose page kick is chosen here, by what it did. */
  struck(h: BossHit, strike: () => void): void {
    const { boss, px, py, dx, dy } = h;
    this._big = heavyNow(this._h.placeId) ? this._heavy : null;
    this._small = blowNow() === 'small';
    const now = performance.now();
    const len = Math.hypot(dx, dy) || 1;
    const share = Math.max(0, boss.hp / boss.maxHp);
    const weak = h.land === 'weak';
    const last = boss.state === 'defeat';
    const hearts = bossRead.row?.struck(px, py, weak, share) ?? 0;
    const place = shotPlace();
    withShot('none', strike);
    const blow = blowOf(weak, hearts, last, this._big !== null);
    if (hitfeelOn() && (place !== 'none' || last)) screenPunch(blow, dx, dy, { x: px, y: py });
    if (hearts > 0 || this._big) this._holdLonger(boss, now);
    this._big?.land(h, last, now);
    this._way = { x: dx / len, y: dy / len };
    this._freeAt = Math.max(now, boss.target.struck?.until ?? now);
    this._stampOn(px, py, this._share - share, weak, now);
    const most = last ? PIECE.pool : this._big ? BIG_BLOW.pieces : 1;
    for (let i = 0; i < Math.min(hearts, most); i++) this._comeOff(h, now, i);
    this._share = share;
    if (last) this._lastBlow(px, py, now);
  }

  private _holdLonger(boss: CarnivalBoss, now: number): void {
    const s = boss.target.struck;
    if (!s || s.until <= now) return;
    boss.target.struck = {
      ...s,
      until: Math.max(s.until, s.from + (this._big ? BIG_BLOW : HEART_BLOW).holdMs),
      whiteUntil: Math.max(s.whiteUntil, now + (this._big ? BIG_BLOW : HEART_BLOW).whiteMs),
    };
  }

  private _stampOn(x: number, y: number, share: number, weak: boolean, now: number): void {
    const key = this._painted(FX_ART.spark) ? FX_ART.spark.key : ART.spark;
    this._stampAt = now;
    this._stampPx =
      stampPx(share) * (this._big ? BIG_BLOW.stamp : this._small ? SHUT_BLOW.stamp : 1);
    this._stamp
      .setTexture(key)
      .setTint(weak ? STAMP.gold : STAMP.white)
      .setRotation(Math.random() * Math.PI)
      .setPosition(x, y)
      .setVisible(true);
    this._poseStamp(now);
  }

  private _poseStamp(now: number): void {
    const p = stampPose(now - this._stampAt);
    if (!p) return void this._stamp.setVisible(false);
    const px = this._stampPx * p.scale;
    this._stamp.setDisplaySize(px, px).setAlpha(p.alpha);
  }

  private _comeOff(h: BossHit, now: number, i: number): void {
    const p = this._pieces.find((q) => !q.on);
    if (!p) return;
    const art = this._art;
    if (this._painted(art)) p.img.setTexture(art.key, this._cut % art.frames);
    else p.img.setTexture(ART.peg);
    this._cut++;
    const side = (this._cut + i) % 2 === 0 ? 1 : -1;
    Object.assign(p, { at: now, from: { x: h.px, y: h.py }, side, on: true });
    p.img.setVisible(true);
    this._posePiece(p, now);
  }

  private _posePiece(p: Piece, now: number): void {
    const k = (now - p.at) / PIECE.ms;
    if (k >= 1) {
      p.on = false;
      p.img.setVisible(false);
      return;
    }
    const q = pieceAt(p.from, p.side, view.bottom, k);
    const wide = p.img.frame.width || 1 / BAKED_SCALE;
    p.img
      .setPosition(q.x, q.y)
      .setScale(q.px / wide)
      .setRotation(q.turn)
      .setAlpha(q.alpha);
  }

  /** The world stands still, then runs slowly, whatever the screen can be touched with; the feel's tier decides. */
  private _lastBlow(x: number, y: number, now: number): void {
    const { holdMs, slowMs } = lastBlowFor(feelTier(), frameNow());
    this._last = { at: now, holdMs, slowMs, told: false };
    this._h.state.freezeMs = holdMs;
    this._h.state.slowMs = slowMs;
    if (!this._painted(FX_ART.impact)) return;
    const px = coverPx({ x, y }, view.left, view.top, view.width, view.height);
    this._frame.setTexture(FX_ART.impact.key).setPosition(x, y).setDisplaySize(px, px);
  }

  /** One frame, real time (after `Feel`, which sets its own shorter hold the frame after his fall). */
  update(): void {
    const boss = this._h.boss();
    if (boss !== this._boss) {
      this._boss = boss;
      if (boss) this._meet(boss);
    }
    const now = performance.now();
    this._heavy?.update(now);
    if (this._stamp.visible) this._poseStamp(now);
    for (const p of this._pieces) if (p.on) this._posePiece(p, now);
    const l = this._last;
    if (!l) return;
    const ms = now - l.at;
    if (!l.told) {
      l.told = true;
      this._h.state.freezeMs = Math.max(0, l.holdMs - ms);
      this._h.state.slowMs = l.slowMs;
    }
    const from = LAST_BLOW.impactFromMs;
    const ready = this._frame.texture.key === FX_ART.impact.key;
    this._frame.setVisible(ready && ms >= from && ms < from + LAST_BLOW.impactMs);
    if (ms >= from + LAST_BLOW.impactMs) this._last = null;
  }

  destroy(): void {
    this._heavy?.destroy();
    for (const o of [this._stamp, this._frame, ...this._pieces.map((p) => p.img)]) o.destroy();
  }
}
