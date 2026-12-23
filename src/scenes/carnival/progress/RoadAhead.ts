/**
 * The road ahead: the whole journey on one strip of paper, the start at the left and the crown at the
 * right. Places behind Granny are gold dots, places ahead pencil dots, every fifth a gold record. The
 * place she is at and the places after it are badges: the singer freed there, then the villains still
 * ahead as shadows, the next with a padlock and, on a tag above it, the launcher waiting there as a
 * dark shape. Granny's bus drives the lane to the next badge, whose villain then comes out of the
 * shadow. Under the next record, five pips: how many singers that band has. Upright the badges stand
 * over the journey's row of dots (`aheadRows.ts`). Pure looks; the beats are in `roadBeats.ts`.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { ART } from '../carnivalArt';
import { bakeCard } from '../win/winArt';
import type { Picture } from '../win/winKeys';
import type { Rect } from '../win/winLayout';
import { roadPlan, type RoadPlan } from './aheadRows';
import { AHEAD, ROAD_LOOK } from './progress.data';
import { ICON_PX, ROAD_ART, bakeFace, bakeRoadArt } from './progressArt';
import {
  JOURNEY,
  bandCompletedBy,
  bandProgress,
  isMilestone,
  milestoneFrom,
  type RoadStop,
} from './progressRules';
import { glintAt, type AheadFrame } from './roadBeats';
import { RoadBadge } from './RoadBadge';

export interface AheadSpec {
  readonly rect: Rect;
  /** The place the bus sets off from (the one just won, or the one before Granny's in the welcome). */
  readonly at: number;
  readonly done: ReadonlySet<number>;
  /** How the place it drives to is shown: a shadow revealed on arrival, or already the world to play. */
  readonly arriving: 'next' | 'current';
  /** The launcher the next padlock gives (on a tag above the place driven to), or null. */
  readonly launcher: Picture | null;
  readonly portrait: boolean;
  readonly depth: number;
  /** Where it folds up to as it leaves (the welcome back sends it toward the rail); else it sinks and fades. */
  readonly foldTo?: { readonly x: number; readonly y: number };
}

const LINE_PX = 3;
const BUS_PX = 34;
const BUS_BAKED_PX = 32;
const BUS_LIFT = 8;
const PIP_GAP = 9;
const PRIZE_SHARE = 0.62;
const FOLD_SHRINK = 0.7;
const SINK_PX = 30;
/** Where in its lane the bus waits before it sets off (0 at the place just won). */
const LANE_START = 0.1;
/** The "you are here" mark on the journey's row (upright). */
const HERE_PX = 15;

export class RoadAhead {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _badges = new Map<number, RoadBadge>();
  private readonly _gold: Phaser.GameObjects.Image;
  private readonly _bus: Phaser.GameObjects.Image;
  private readonly _here: Phaser.GameObjects.Image | null = null;
  private readonly _prize: Phaser.GameObjects.Container | null = null;
  private readonly _p: RoadPlan;
  private readonly _left: number;
  private readonly _busFrom: number;
  private readonly _busTo: number;
  private readonly _shadows: RoadBadge[] = [];
  /** The place just won completed its band of five: its badge (with the gold record) celebrates. */
  private readonly _bandDone: boolean;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _s: AheadSpec,
  ) {
    bakeRoadArt(_scene);
    const r = _s.rect;
    const inner = r.w - AHEAD.pad * 2;
    const max = AHEAD.badge[_s.portrait ? 'portrait' : 'landscape'];
    this._p = roadPlan(inner, r.y, r.h, _s.at, max, _s.portrait);
    this._left = r.x - inner / 2;
    const p = this._p;
    this._bandDone = _s.arriving === 'next' && bandCompletedBy(_s.at, _s.done);
    this._box = _scene.add.container(0, 0).setDepth(_s.depth).setVisible(false);
    const rim = 24;
    this._box.add(
      _scene.add.image(r.x, r.y, bakeCard(_scene, r.w - rim, r.h - rim)).setScale(BAKED_SCALE),
    );
    const x0 = this._x(p.dotX[0] ?? 0);
    const x1 = this._x(p.dotX[JOURNEY - 1] ?? 0);
    this._box.add(this._line(x0, x1 - x0, ROAD_LOOK.pencil, p.dotY));
    this._gold = this._line(x0, 1, COLOUR.sunnyGold, p.dotY);
    this._box.add(this._gold);
    if (p.twoRows)
      this._box.add(
        this._line(this._x(p.laneFrom), p.laneTo - p.laneFrom, ROAD_LOOK.pencil, p.rowY),
      );
    this._dots();
    if (p.twoRows) {
      this._here = this._icon(ROAD_ART.stone, x0, p.dotY, HERE_PX, 11).setTint(COLOUR.grannyPink);
      this._box.add(this._here);
    }
    this._placeBadges();
    // The bus drives the lane between the two badges (it waits beside the last one at the journey's end).
    const lane0 = this._x(p.laneFrom);
    const lane1 = this._x(p.laneTo);
    const room = Math.max(0, lane1 - lane0 - BUS_PX);
    this._busFrom = lane0 + BUS_PX / 2 + room * LANE_START;
    this._busTo = lane1 > lane0 ? lane1 - BUS_PX / 2 : this._busFrom;
    this._bus = _scene.add
      .image(this._busFrom, p.rowY - BUS_LIFT, ROAD_ART.bus)
      .setScale((BAKED_SCALE * BUS_PX) / BUS_BAKED_PX);
    this._box.add(this._bus);
    const next = p.badges.find((b) => b.index === _s.at + 1);
    this._prize = next ? this._pinPrize(this._x(next.x), p.rowY) : null;
    this._bandPips();
  }

  private _x(planX: number): number {
    return this._left + planX;
  }

  private _line(x: number, w: number, tint: number, y: number): Phaser.GameObjects.Image {
    return this._scene.add
      .image(x, y, ART.white)
      .setOrigin(0, 0.5)
      .setDisplaySize(Math.max(1, w), LINE_PX)
      .setTint(tint);
  }

  private _icon(
    key: string,
    x: number,
    y: number,
    px: number,
    baked: number,
  ): Phaser.GameObjects.Image {
    return this._scene.add.image(x, y, key).setScale((BAKED_SCALE * px) / baked);
  }

  /** The journey's places as dots (gold behind Granny), gold records and the crown at the end. One row: not under a badge. */
  private _dots(): void {
    const p = this._p;
    const s = this._s;
    const under = new Set(p.twoRows ? [] : p.badges.map((b) => b.index));
    for (let i = 0; i < JOURNEY; i++) {
      if (under.has(i)) continue;
      const x = this._x(p.dotX[i] ?? 0);
      const behind = s.done.has(i) || i <= s.at;
      if (i === JOURNEY - 1) {
        this._box.add(this._icon(ROAD_ART.crown, x, p.dotY - 6, AHEAD.endPx, ICON_PX.crown + 6));
      } else if (isMilestone(i)) {
        const rec = this._icon(ROAD_ART.record, x, p.dotY, AHEAD.recordPx, ICON_PX.record + 3);
        this._box.add(rec.setAlpha(behind ? 1 : 0.8));
      } else {
        const dot = this._scene.add.image(x, p.dotY, ROAD_ART.dot).setScale(BAKED_SCALE);
        this._box.add(dot.setTint(behind ? COLOUR.sunnyGold : ROAD_LOOK.pencil));
      }
    }
  }

  private _placeBadges(): void {
    const p = this._p;
    for (const b of p.badges) {
      const badge = new RoadBadge(this._scene, this._stop(b.index), p.d);
      badge.setPosition(this._x(b.x), p.rowY);
      this._badges.set(b.index, badge);
      if (b.index > this._s.at + 1) this._shadows.push(badge);
      this._box.add(badge.box);
    }
  }

  private _stop(i: number): RoadStop {
    const s = this._s;
    const role =
      i <= s.at
        ? s.done.has(i) || i === s.at
          ? 'done'
          : 'missed'
        : i === s.at + 1
          ? s.arriving
          : 'later';
    return { index: i, role, milestone: isMilestone(i), final: i === JOURNEY - 1 };
  }

  /** The launcher waiting at the place driven to: its dark shape on a gold tag, above the badge. */
  private _pinPrize(x: number, y: number): Phaser.GameObjects.Container | null {
    const pic = this._s.launcher;
    if (!pic) return null;
    const d = this._p.d;
    const px = d * PRIZE_SHARE;
    const face = bakeFace(this._scene, pic.key, 'shadow', px * 0.78);
    if (!face) return null;
    // A little left of the badge's top (a gold record may stand at its right).
    const c = this._scene.add.container(x - d * 0.12, y - d / 2 - px * 0.42);
    c.add(this._icon(ROAD_ART.tag, 0, 0, px, ICON_PX.tag + 8));
    c.add(this._scene.add.image(0, 0, face).setScale(BAKED_SCALE).setRotation(-0.35));
    c.add(this._icon(ROAD_ART.padlock, px * 0.32, px * 0.3, px * 0.34, ICON_PX.padlock));
    c.setScale(0);
    this._box.add(c);
    return c;
  }

  /** Pips under the next record (or the crown): the singers that band has, and still needs. */
  private _bandPips(): void {
    const p = this._p;
    const m = milestoneFrom(this._s.at + 1);
    if (m < 0) return;
    const { have, need } = bandProgress(m, this._s.done);
    const badge = !p.twoRows ? p.badges.find((b) => b.index === m) : undefined;
    const x = this._x(badge ? badge.x : (p.dotX[m] ?? 0));
    const y = badge ? p.rowY + p.d / 2 + 9 : p.dotY + 14;
    for (let k = 0; k < need; k++) {
      const dot = this._scene.add
        .image(x + (k - (need - 1) / 2) * PIP_GAP, y, ROAD_ART.dot)
        .setScale(BAKED_SCALE * 1.1)
        .setTint(k < have ? COLOUR.sunnyGold : ROAD_LOOK.pencil);
      this._box.add(dot);
    }
  }

  /** Per frame of the moment (or the welcome back). */
  update(f: AheadFrame, tMs: number): void {
    // One face drawn a frame, from the moment's first frame: all are in long before the strip shows.
    for (const b of this._badges.values()) if (!b.hasFace && b.tryFace()) break;
    const show = f.in > 0 && f.out < 1;
    this._box.setVisible(show);
    if (!show) return;
    // Scaled about the paper's middle, which travels (folding up toward the rail, or sinking a little).
    const r = this._s.rect;
    const fold = this._s.foldTo;
    const k = f.out;
    const scale = f.in * (fold ? 1 - FOLD_SHRINK * k : 1);
    const cx = fold ? r.x + (fold.x - r.x) * k : r.x;
    const cy = fold ? r.y + (fold.y - r.y) * k : r.y + k * SINK_PX;
    this._box
      .setAlpha(fold ? 1 - k * k : 1 - k)
      .setScale(scale)
      .setPosition(cx - r.x * scale, cy - r.y * scale);
    const p = this._p;
    const x = this._busFrom + (this._busTo - this._busFrom) * f.bus;
    this._bus.setPosition(x, p.rowY - BUS_LIFT - Math.sin(f.bus * Math.PI) * 6);
    // The journey's gold reaches the place won, then (upright) the next as the bus arrives.
    const at = this._x(p.dotX[this._s.at] ?? 0);
    const to = this._x(p.dotX[Math.min(JOURNEY - 1, this._s.at + 1)] ?? 0);
    const here = p.twoRows ? at + (to - at) * f.bus : x;
    const x0 = this._x(p.dotX[0] ?? 0);
    this._gold.setDisplaySize(Math.max(1, here - x0), LINE_PX);
    this._here?.setX(here);
    if (this._s.arriving === 'next') this._badges.get(this._s.at + 1)?.reveal(f.reveal);
    this._prize?.setScale(f.tag).setRotation(Math.sin(tMs / 280) * 0.1);
    const glint = glintAt(tMs, this._shadows.length);
    this._shadows.forEach((b, i) => b.box.setScale(i === glint ? 1.12 : 1));
    if (this._bandDone)
      this._badges.get(this._s.at)?.box.setScale(1 + 0.22 * Math.abs(Math.sin(tMs / 170)) * f.in);
  }

  destroy(): void {
    this._box.destroy();
  }
}
