/**
 * Soak-to-find: five tiny critters hide in each place's scenery and only water reveals them. Water
 * that lands is remembered in a coarse grid and shown as wet blots; when enough of a critter's patch
 * is painted it pops out, yawns, pays and goes into one of five jars at the screen's edge. A faint
 * shimmer over an unfound critter's place steers the painter.
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { VISITOR_ART_READY } from '../../../entities/visitor/visitorArt.data';
import { VISITOR_DEFS } from '../../../entities/visitor/visitor.data';
import { castFor } from '../../../entities/visitor/visitorSchedule';
import type { VisitorId } from '../../../entities/visitor/visitor.types';
import { findFound } from '../../../systems/funnelBreakthrough';
import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { loadPictures } from '../../../utils/onDemandArt';
import { view } from '../../../utils/view';
import { payWord } from '../hitpay/hitPayRules';
import { ART } from '../carnivalArt';
import type { CarnivalFx } from '../CarnivalFx';
import {
  BLOT_ALPHA,
  BLOT_CAP,
  BLOT_LIFE_MS,
  BLOT_PX,
  CRITTERS_PER_PLACE,
  CRITTER_PX,
  FIND_PAY,
  FLY_MS,
  JAR_CRITTER_SHARE,
  JAR_FROM_RIGHT_PX,
  JAR_FROM_TOP_PX,
  JAR_GAP_PX,
  JAR_PX,
  PATCH_RADIUS_PX,
  POP_MS,
  SHIMMER_EVERY_MS,
  SKETCH_FROM_SHARE,
  SKETCH_MAX_ALPHA,
  STAMP_RADIUS_PX,
} from './hidden.data';
import {
  findable,
  isFound,
  crittersFor,
  nextShimmer,
  shimmerDue,
  spotsFor,
  WashGrid,
  type Box,
} from './hiddenRules';

const JAR_KEY = 'carn_jar';
const DEPTH_BLOT = 2;
const DEPTH_CRITTER = 3;
const DEPTH_JAR = 80;
const PENCIL_TINT = 0x6b6f8c;

interface Critter {
  id: VisitorId;
  x: number;
  y: number;
  img: Phaser.GameObjects.Image | null;
  found: boolean;
}

interface Blot {
  img: Phaser.GameObjects.Image;
  life: number;
}

/** What soak-to-find asks of the scene. */
export interface HiddenHost {
  readonly scene: Phaser.Scene;
  readonly fx: CarnivalFx;
  readonly bounds: Box;
  readonly placeId: string;
  pay(gold: number, x: number, y: number): number;
  shout(text: string): void;
}

export class Hidden {
  private readonly _grid: WashGrid;
  private readonly _critters: Critter[] = [];
  private readonly _blots: Blot[] = [];
  private readonly _jars: Phaser.GameObjects.Image[] = [];
  private _lastShimmerAt = 0;
  private _lastShimmer = -1;
  private _blotNext = 0;
  private _foundCount = 0;
  private _hold = false;

  constructor(private readonly _h: HiddenHost) {
    this._grid = new WashGrid(_h.bounds);
    const scene = _h.scene;
    bakeGraphics(scene, JAR_KEY, JAR_PX / 2 + 3, (g) => {
      g.fillStyle(0xffffff, 0.35).fillCircle(0, 0, JAR_PX / 2);
      g.lineStyle(4, COLOUR.ink, 0.9).strokeCircle(0, 0, JAR_PX / 2);
      g.lineStyle(2, 0xffffff, 0.8).strokeCircle(0, 0, JAR_PX / 2 - 4);
    });
    for (let i = 0; i < CRITTERS_PER_PLACE; i++) {
      this._jars.push(
        scene.add
          .image(this._jarX(), this._jarY(i), JAR_KEY)
          .setScale(BAKED_SCALE)
          .setDepth(DEPTH_JAR)
          .setAlpha(0.55)
          .setVisible(false),
      );
    }
    for (let i = 0; i < BLOT_CAP; i++) {
      this._blots.push({
        img: scene.add
          .image(0, 0, ART.glow)
          .setScale((BLOT_PX / 240) * 1)
          .setTint(COLOUR.waterBlue)
          .setDepth(DEPTH_BLOT)
          .setVisible(false),
        life: 0,
      });
    }
    this._place();
  }

  private _jarX(): number {
    return view.right - JAR_FROM_RIGHT_PX;
  }

  private _jarY(i: number): number {
    return view.top + JAR_FROM_TOP_PX + i * (JAR_PX + JAR_GAP_PX);
  }

  private _place(): void {
    const b = this._h.bounds;
    const cast = castFor(this._h.placeId).filter((id) => VISITOR_DEFS[id].kind !== 'blocker');
    const ids = crittersFor(cast, VISITOR_ART_READY) as VisitorId[];
    const spots = spotsFor(this._h.placeId);
    ids.forEach((id, i) => {
      const s = spots[i];
      if (!s) return;
      this._critters.push({
        id,
        x: b.left + s[0] * (b.right - b.left),
        y: b.top + s[1] * (b.bottom - b.top),
        img: null,
        found: false,
      });
    });
    const pics = ids.map((id) => ({
      key: SPRITE_KEYS.visitor(id),
      path: SPRITE_KEYS.visitorPath(id),
    }));
    loadPictures(this._h.scene, pics, () => this._makeImages());
  }

  private _makeImages(): void {
    for (const c of this._critters) {
      const key = SPRITE_KEYS.visitor(c.id);
      if (c.img || !this._h.scene.textures.exists(key)) continue;
      const img = this._h.scene.add.image(c.x, c.y, key).setDepth(DEPTH_CRITTER).setAlpha(0);
      img.setScale(CRITTER_PX / img.height).setTint(PENCIL_TINT);
      c.img = img;
    }
  }

  /** Water has landed at (x, y): remember it and leave a wet blot. */
  landed(x: number, y: number): void {
    this._grid.stamp(x, y, STAMP_RADIUS_PX);
    const blot = this._blots[this._blotNext];
    this._blotNext = (this._blotNext + 1) % this._blots.length;
    if (blot) {
      blot.life = BLOT_LIFE_MS;
      blot.img.setPosition(x, y).setVisible(true).setAlpha(BLOT_ALPHA);
    }
  }

  /** While a boss has the stage the jars and found critters go quiet, so the screen holds only what matters. */
  setBossUp(on: boolean): void {
    if (on === this._hold) return;
    this._hold = on;
    for (const j of this._jars) j.setVisible(!on && j.alpha >= 1);
    for (const c of this._critters) if (c.found) c.img?.setVisible(!on);
  }

  /** How many critters have been found this run. */
  get found(): number {
    return this._foundCount;
  }

  /** The critters' places and states, for tests and the debug hook. */
  list(): { id: string; x: number; y: number; found: boolean }[] {
    return this._critters.map((c) => ({ id: c.id, x: c.x, y: c.y, found: c.found }));
  }

  update(dtS: number, runMs: number): void {
    this._grid.dry(dtS);
    for (const b of this._blots) {
      if (b.life <= 0) continue;
      b.life -= dtS * 1000;
      if (b.life <= 0) b.img.setVisible(false);
      else b.img.setAlpha(BLOT_ALPHA * Math.min(1, b.life / (BLOT_LIFE_MS * 0.5)));
    }
    this._makeImages();
    for (const c of this._critters) {
      if (c.found) continue;
      const share = this._grid.paintedShare(c.x, c.y, PATCH_RADIUS_PX);
      if (c.img) {
        const k = Math.max(0, (share - SKETCH_FROM_SHARE) / (1 - SKETCH_FROM_SHARE));
        c.img.setAlpha(findable(runMs) && !this._hold ? k * SKETCH_MAX_ALPHA : 0);
      }
      if (findable(runMs) && isFound(share)) this._find(c);
    }
    this._shimmer(runMs);
  }

  private _shimmer(runMs: number): void {
    if (!shimmerDue(runMs, this._lastShimmerAt, SHIMMER_EVERY_MS)) return;
    const i = nextShimmer(
      this._critters.map((c) => c.found),
      this._lastShimmer,
    );
    this._lastShimmerAt = runMs;
    const c = this._critters[i];
    if (i < 0 || !c) return;
    this._lastShimmer = i;
    this._h.fx.ring(c.x, c.y, 1.1, 0xffffff);
    this._h.fx.splash(c.x, c.y, 4, 0.3, 0xffffff);
  }

  private _find(c: Critter): void {
    c.found = true;
    this._foundCount++;
    const n = this._foundCount;
    findFound(n);
    const { fx, scene } = this._h;
    fx.ring(c.x, c.y, 1.7, COLOUR.sunnyGold);
    fx.confetti(c.x, c.y, 14);
    const paid = this._h.pay(FIND_PAY, c.x, c.y);
    fx.float(c.x, c.y - 56, `FOUND! ${payWord(paid) ?? ''}`, '#FFC93C');
    this._h.shout(
      n === CRITTERS_PER_PLACE ? 'ALL FIVE FOUND!' : `FOUND ${n}/${CRITTERS_PER_PLACE}`,
    );
    const img = c.img;
    if (!img) return;
    const full = CRITTER_PX / img.height;
    img
      .clearTint()
      .setAlpha(1)
      .setDepth(DEPTH_JAR - 1)
      .setScale(full * 0.2);
    scene.tweens.add({
      targets: img,
      scale: full * 1.25,
      duration: POP_MS * 0.3,
      ease: 'Back.Out',
      onComplete: () => {
        // The yawn: a slow stretch up and down, then off to the jar.
        scene.tweens.add({
          targets: img,
          scaleY: full * 1.05,
          scaleX: full * 0.95,
          duration: POP_MS * 0.35,
          yoyo: true,
          ease: 'Sine.InOut',
          onComplete: () => this._toJar(c, n - 1, full),
        });
      },
    });
  }

  private _toJar(c: Critter, slot: number, full: number): void {
    const img = c.img;
    const jar = this._jars[slot];
    if (!img || !jar) return;
    // An empty jar is never drawn (nothing to read): a jar appears only as its critter arrives.
    jar.setAlpha(1).setVisible(!this._hold);
    const small = ((JAR_PX * JAR_CRITTER_SHARE) / img.height) * 1;
    this._h.scene.tweens.add({
      targets: img,
      x: jar.x,
      y: jar.y,
      scale: Math.min(small, full),
      duration: FLY_MS,
      ease: 'Quad.InOut',
      onComplete: () => {
        this._h.fx.ring(jar.x, jar.y, 0.5, COLOUR.sunnyGold);
      },
    });
  }

  destroy(): void {
    for (const c of this._critters) c.img?.destroy();
    for (const b of this._blots) b.img.destroy();
    for (const j of this._jars) j.destroy();
  }
}
