/**
 * The road in play: a small strip in the HUD between the coins and the hearts. The place before is
 * its freed singer, the world being played is its villain in a gold ring, and ahead of it the next
 * villains wait as shadows (the next with a padlock; a gold record on every fifth place, a crown on
 * the last). Five stones on the road are the waves; Granny's bus hops a stone for each wave cleared
 * and waits at the last while the villain is fought. Wordless, never pressed, faded out during the
 * villain's warning, the welcome back and the end of a place (whose map card is then the one progress
 * picture on screen). Baked pictures only.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { ART } from '../carnivalArt';
import { RAIL, ROAD_LOOK } from './progress.data';
import { ROAD_ART, bakeRoadArt } from './progressArt';
import type { ProgressHost } from './progressHost';
import { busX, railLayout, railStops, roadStepOf, type RailLayout } from './progressRules';
import { RoadBadge } from './RoadBadge';

const FACE_POLL_MS = 250;
const LINE_PX = 3;
const POP_MS = 260;
const BUS_BAKED_PX = 32;
/** The bus stands on the road: its middle this far above the line, px. */
const BUS_LIFT = 7;
const DASH_EVERY_PX = 9;

export class ProgressRail {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _l: RailLayout;
  private readonly _badges: RoadBadge[] = [];
  private readonly _stones: Phaser.GameObjects.Image[] = [];
  private readonly _pops: number[] = [];
  private readonly _gold: Phaser.GameObjects.Image;
  private readonly _bus: Phaser.GameObjects.Image;
  private _ready = false;
  private _pollMs = 0;
  private _step: number;
  private _from: number;
  private _to: number;
  private _hopMs: number = RAIL.hopMs;
  private _alpha = 0;
  private _hidden = false;
  private _held = false;
  private _t = 0;

  constructor(
    private readonly _h: ProgressHost,
    index: number,
    done: ReadonlySet<number>,
  ) {
    const scene = _h.scene;
    bakeRoadArt(scene);
    const k = view.portrait ? 'portrait' : 'landscape';
    const stops = railStops(index, done, RAIL.maxAhead[k]);
    const l = railLayout(
      { left: view.left, top: view.top, width: view.width, portrait: view.portrait },
      stops,
    );
    this._l = l;
    this._box = scene.add.container(0, 0).setDepth(RAIL.depth).setAlpha(0).setVisible(false);
    const line = (x: number, w: number, tint: number): Phaser.GameObjects.Image =>
      scene.add
        .image(x, l.y, ART.white)
        .setOrigin(0, 0.5)
        .setDisplaySize(Math.max(1, w), LINE_PX)
        .setTint(tint);
    this._box.add(line(l.roadFrom, l.roadTo - l.roadFrom, ROAD_LOOK.pencil));
    this._gold = line(l.roadFrom, 1, COLOUR.sunnyGold);
    this._box.add(this._gold);
    if (l.post !== null)
      this._box.add(
        scene.add.image(l.post, l.y - 4, ROAD_ART.post).setScale(BAKED_SCALE * l.scale),
      );
    for (const x of l.stones) {
      const st = scene.add
        .image(x, l.y, ROAD_ART.stone)
        .setScale(BAKED_SCALE * l.scale)
        .setTint(COLOUR.softSlate);
      this._stones.push(st);
      this._pops.push(Infinity);
      this._box.add(st);
    }
    this._dashes();
    // Seen from the side on a side-on road (the map card's bus is the painted one from above). It is
    // drawn under the badges: setting off, it pulls out from behind the place just freed.
    this._bus = scene.add
      .image(l.roadFrom, l.y, ROAD_ART.bus)
      .setScale((BAKED_SCALE * RAIL.busPx * l.scale) / BUS_BAKED_PX);
    this._box.add(this._bus);
    for (const b of l.badges) {
      const badge = new RoadBadge(scene, b.stop, b.d).setPosition(b.x, l.y);
      this._badges.push(badge);
      this._box.add(badge.box);
    }
    this._step = this._from = this._to = this._target();
  }

  /** Pencil dashes on the road ahead, between the world's badge and the ones after it. */
  private _dashes(): void {
    const l = this._l;
    const scene = this._h.scene;
    const ahead = l.badges.filter((b) => b.stop.role !== 'done' && b.stop.role !== 'missed');
    for (let i = 0; i + 1 < ahead.length; i++) {
      const a = ahead[i];
      const b = ahead[i + 1];
      if (!a || !b) continue;
      const from = a.x + a.d / 2 + 3;
      const to = b.x - b.d / 2 - 3;
      const n = Math.max(1, Math.round((to - from) / DASH_EVERY_PX));
      for (let k = 0; k < n; k++)
        this._box.add(
          scene.add
            .image(from + ((k + 0.5) * (to - from)) / n, l.y, ROAD_ART.dash)
            .setScale(BAKED_SCALE * l.scale)
            .setTint(ROAD_LOOK.pencil),
        );
    }
  }

  private _target(): number {
    return roadStepOf(this._h.state.wavesCleared, this._h.bossOut());
  }

  /** The end of a place has the stage: the rail steps aside (it comes back if play goes on here). */
  hideForWin(): void {
    this._hidden = true;
  }

  /** The welcome back holds it hidden while its own road is shown. */
  hold(on: boolean): void {
    this._held = on;
  }

  /** Per frame. */
  update(dtMs: number): void {
    this._t += dtMs;
    const s = this._h.state;
    if (!this._ready) {
      this._pollMs -= dtMs;
      if (this._pollMs <= 0) {
        this._pollMs = FACE_POLL_MS;
        // At most one face drawn a poll, so the faces cost nothing a frame can feel.
        const waiting = this._badges.filter((b) => !b.hasFace);
        for (const b of waiting) if (b.tryFace()) break;
        this._ready = this._badges.every((b) => b.hasFace);
      }
    }
    if (this._hidden && s.mode === 'play') this._hidden = false;
    const want = !this._hidden && !this._held && !s.coldOpenHolds;
    const rate = dtMs / (want ? RAIL.fadeInMs : RAIL.hideMs);
    this._alpha = want ? Math.min(1, this._alpha + rate) : Math.max(0, this._alpha - rate);
    this._box.setAlpha(this._alpha).setVisible(this._alpha > 0.001);
    if (!this._box.visible) return;
    this._moveBus(dtMs);
    this._badges.find((b) => b.stop.role === 'current')?.fight(this._h.bossOut(), this._t);
  }

  /** The bus hops from stone to stone; a stone it reaches turns gold with a pop. */
  private _moveBus(dtMs: number): void {
    const l = this._l;
    const target = this._target();
    if (target !== this._to) {
      this._from = this._step;
      this._to = target;
      this._hopMs = 0;
    }
    this._hopMs += dtMs;
    const k = Math.min(1, this._hopMs / RAIL.hopMs);
    this._step = this._from + (this._to - this._from) * k * k * (3 - 2 * k);
    const hop = k < 1 ? Math.sin(k * Math.PI) * 6 * l.scale : 0;
    const x = busX(l, this._step);
    this._bus.setPosition(x, l.y - BUS_LIFT * l.scale - hop);
    this._gold.setDisplaySize(Math.max(1, x - l.roadFrom), LINE_PX);
    this._stones.forEach((st, i) => {
      const reached = this._step >= i + 0.98;
      if (reached && this._pops[i] === Infinity) {
        this._pops[i] = 0;
        st.setTint(COLOUR.sunnyGold);
      } else if (!reached && this._pops[i] !== Infinity) {
        this._pops[i] = Infinity;
        st.setTint(COLOUR.softSlate);
      }
      const ms = this._pops[i] ?? Infinity;
      if (ms !== Infinity) this._pops[i] = ms + dtMs;
      const pop = ms < POP_MS ? 1 + 0.7 * Math.sin((ms / POP_MS) * Math.PI) : 1;
      st.setScale(BAKED_SCALE * l.scale * pop);
    });
  }

  /** For the dev checks: where the bus is and what is shown. */
  get debug(): { step: number; alpha: number; stops: number[]; faces: boolean } {
    return {
      step: Math.round(this._step * 100) / 100,
      alpha: Math.round(this._alpha * 100) / 100,
      stops: this._badges.map((b) => b.stop.index),
      faces: this._ready,
    };
  }

  destroy(): void {
    this._box.destroy();
  }
}
