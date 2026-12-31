/**
 * The snatch, seen up close (FREE THE BAND): as the villain flings the cage it flies to the middle of the
 * stage and grows, so the musician is big, trembling and crying; three padlocks clank onto the cage one
 * after another (the three things to break); then the cage shrinks into its corner, where the corner cage
 * and its three pips take over. Wordless. Timing in `closeUpRules.ts`, numbers in `purpose.data.ts`.
 */

import type Phaser from 'phaser';

import { waterSound } from '../../../audio/WaterSound';
import { lightFx } from '../../../systems/lightFx';
import { bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { turnCage } from '../../../r3d/props3d/propSeam';
import { CAGE_KEYS } from '../arcPictures';
import { CAGE_PICTURES } from '../../show/cageArt';
import type { Bounds } from '../behaviours';
import type { CageSpot } from '../cageLayout';
import type { CarnivalAudio } from '../CarnivalAudio';
import type { CarnivalFx } from '../CarnivalFx';
import { leaderKey } from '../carnivalLoad';
import type { OpenKind } from '../coldopen/coldOpen.data';
import { closeUpAt, growEase, shrinkEase } from './closeUpRules';
import { padlocksOn } from '../reward/rewardSwitch';
import { pipSpot } from './pipLayout';
import { fitHeight, lockKey } from './padlockPip';
import { BIG, LOCK_DROP, LOCKS_ON_CAGE, PLEAD, SINGER } from './purpose.data';

const DEPTH = 33;
const TEAR_KEY = 'purpose_tear';
const TEARS = 6;

export interface CloseUpHost {
  readonly scene: Phaser.Scene;
  readonly fx: CarnivalFx;
  readonly audio: CarnivalAudio;
  readonly placeId: string;
  readonly bounds: Bounds;
  readonly kind: OpenKind;
  /** Unused: the fling's length comes with each frame (`paintFor`). */
  readonly growMs: number;
  /** The corner cage's spot. */
  readonly home: CageSpot;
}

export class CageCloseUp {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _singer: Phaser.GameObjects.Image | null = null;
  private readonly _locks: Phaser.GameObjects.Image[] = [];
  private readonly _tears: Phaser.GameObjects.Image[] = [];
  private readonly _bigH: number;
  private _from: { x: number; y: number } | null = null;
  private _clanked = 0;
  private _tearMs = 0;
  private _tearNext = 0;
  private _done = false;

  /** The cage's far and near layers: they turn together as it hangs. */
  private readonly _bars: (Phaser.GameObjects.Image | null)[] = [];

  constructor(private readonly _h: CloseUpHost) {
    const scene = _h.scene;
    const fieldH = _h.bounds.bottom - _h.bounds.top;
    const k = view.portrait ? 'portrait' : 'landscape';
    this._bigH = Math.min(BIG.maxPx, view.width * BIG.viewShare[k], fieldH * BIG.fieldShare);
    this._box = scene.add.container(0, 0).setDepth(DEPTH).setVisible(false);
    const [back, front] = CAGE_PICTURES;
    const has = (key: string | undefined): key is string => !!key && scene.textures.exists(key);
    const add = (key: string, share: number): Phaser.GameObjects.Image => {
      const img = scene.add.image(0, 0, key);
      fitHeight(img, this._bigH * share);
      this._box.add(img);
      return img;
    };
    this._bars[0] = has(back?.key) ? add(back.key, 1) : null;
    const singer = leaderKey(_h.placeId);
    if (has(singer)) {
      this._singer = add(singer, SINGER.share).setOrigin(0.5, 1);
    }
    this._bars[1] = has(front?.key) ? add(front.key, 1) : null;
    for (const x of LOCKS_ON_CAGE.xs) {
      const l = add(lockKey(scene, false), LOCKS_ON_CAGE.size);
      l.setPosition(x * this._bigH, LOCKS_ON_CAGE.y * this._bigH).setVisible(false);
      this._locks.push(l);
    }
    bakeGraphics(scene, TEAR_KEY, 10, (g) => {
      g.fillStyle(COLOUR.ink, 1).fillCircle(0, 3, 7).fillTriangle(-6, 1, 6, 1, 0, -10);
      g.fillStyle(COLOUR.waterBlue, 1).fillCircle(0, 3, 5).fillTriangle(-4, 1, 4, 1, 0, -7);
    });
    for (let i = 0; i < TEARS; i++) {
      this._tears.push(
        scene.add
          .image(0, 0, TEAR_KEY)
          .setDepth(DEPTH + 1)
          .setVisible(false),
      );
    }
  }

  /** The middle of the stage, where it pleads. */
  private _mid(): { x: number; y: number } {
    const k = view.portrait ? 'portrait' : 'landscape';
    return { x: view.left + view.width * BIG.x, y: view.top + view.height * BIG.y[k] };
  }

  /** True once the cage has reached its corner. */
  get done(): boolean {
    return this._done;
  }

  /** One frame: `sinceFlingMs` after the fling (`growMs` long) began; `from` is where his arm holds the cage. */
  paintFor(
    growMs: number,
    sinceFlingMs: number,
    dtMs: number,
    from: { x: number; y: number },
  ): void {
    if (this._done) return;
    const at = closeUpAt(this._h.kind, growMs, sinceFlingMs);
    if (at.beat === 'wait') return;
    if (at.beat === 'done') return this._finish();
    this._from ??= { ...from };
    const mid = this._mid();
    const home = this._h.home;
    const startScale = home.h / this._bigH;
    let x = mid.x;
    let y = mid.y;
    let scale = 1;
    if (at.beat === 'grow') {
      const e = growEase(at.k, BIG.overshoot);
      const p = Math.min(1, e);
      x = this._from.x + (mid.x - this._from.x) * p;
      y = this._from.y + (mid.y - this._from.y) * p - Math.sin(Math.PI * p) * BIG.lift;
      scale = startScale + (1 - startScale) * e;
    } else if (at.beat === 'shrink') {
      const e = shrinkEase(at.k);
      x = mid.x + (home.x - mid.x) * e;
      y = mid.y + (home.y - mid.y) * e - Math.sin(Math.PI * e) * BIG.lift * 0.6;
      scale = 1 + (startScale - 1) * e;
    }
    const pleading = at.beat === 'plead';
    const shake = pleading ? Math.sin((sinceFlingMs / 1000) * PLEAD.trembleHz * Math.PI * 2) : 0;
    this._box.setVisible(true).setPosition(x, y).setScale(scale);
    turnCage(this._bars, CAGE_KEYS, sinceFlingMs / 1000, 0, 1);
    this._singer
      ?.setPosition(shake * PLEAD.tremblePx, SINGER.feetY * this._bigH)
      .setRotation(shake * 0.03);
    if (padlocksOn())
      this._paintLocks(at.drops, at.locks, at.beat === 'shrink' ? shrinkEase(at.k) : 0);
    if (pleading) this._cry(dtMs, x, y);
    this._stepTears(dtMs);
  }

  /** The padlocks drop on with a clank each; while the cage shrinks they slide toward the pips' places. */
  private _paintLocks(drops: readonly number[], locks: number, shrinkK: number): void {
    const home = this._h.home;
    const scale = this._box.scaleX || 1;
    this._locks.forEach((l, i) => {
      const d = drops[i] ?? 0;
      const baseX = (LOCKS_ON_CAGE.xs[i] ?? 0) * this._bigH;
      const baseY = LOCKS_ON_CAGE.y * this._bigH;
      l.setVisible(d > 0);
      if (d <= 0) return;
      const fall = 1 - d * d;
      let lx = baseX;
      let ly = baseY - fall * LOCK_DROP.fromShare * this._bigH;
      if (shrinkK > 0) {
        // Toward where its pip will sit under the corner cage (in the box's own units).
        const pip = pipSpot(home.x, home.y, home.h, i);
        lx += ((pip.x - this._box.x) / scale - lx) * shrinkK;
        ly += ((pip.y - this._box.y) / scale - ly) * shrinkK;
      }
      l.setPosition(lx, ly).setAlpha(Math.min(1, d * 2));
    });
    for (; this._clanked < locks; this._clanked++) this._clank(this._clanked);
  }

  private _clank(i: number): void {
    const l = this._locks[i];
    if (!l) return;
    const m = this._box.getWorldTransformMatrix();
    const p = m.transformPoint(l.x, l.y);
    const fx = this._h.fx;
    fx.ring(p.x, p.y, 1.1 + i * 0.25, COLOUR.cloud);
    fx.kick(i === 2);
    waterSound.impact('metal', 0, 0.7 + i * 0.15);
    this._h.scene.tweens.add({
      targets: l,
      scaleX: l.scaleX * 1.35,
      scaleY: l.scaleY * 0.8,
      duration: 70,
      yoyo: true,
    });
  }

  /** Tears fall from the musician's eyes, left and right in turn. */
  private _cry(dtMs: number, x: number, y: number): void {
    this._tearNext -= dtMs;
    if (this._tearNext > 0) return;
    this._tearNext = lightFx() ? PLEAD.tearMsLight : PLEAD.tearMs;
    const t = this._tears.find((img) => !img.visible);
    if (!t) return;
    const side = this._tearMs++ % 2 === 0 ? -1 : 1;
    const h = this._bigH * this._box.scaleX;
    t.setPosition(x + side * h * SINGER.eyeX, y + h * SINGER.eyeY)
      .setVisible(true)
      .setAlpha(1)
      .setScale(PLEAD.tearScale * (0.85 + Math.random() * 0.3))
      .setData('vx', side * (20 + Math.random() * 30))
      .setData('age', 0);
  }

  private _stepTears(dtMs: number): void {
    for (const t of this._tears) {
      if (!t.visible) continue;
      const age = (t.getData('age') as number) + dtMs;
      t.setData('age', age);
      const s = dtMs / 1000;
      t.x += (t.getData('vx') as number) * s;
      t.y += (PLEAD.tearFallPx * 2.4 + age * 0.25) * s;
      t.setAlpha(Math.max(0, 1 - age / 650));
      if (age > 650) t.setVisible(false);
    }
  }

  private _finish(): void {
    this._done = true;
    this._box.setVisible(false);
    for (const t of this._tears) t.setVisible(false);
  }

  destroy(): void {
    this._box.destroy();
    for (const t of this._tears) t.destroy();
  }
}
