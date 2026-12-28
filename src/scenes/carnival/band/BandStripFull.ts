/**
 * The whole band in play (`bandStrip.data.ts`): a window of the 25 musicians along the bottom-right edge,
 * the freed in colour bobbing on the beat, the place's captive in colour behind bars with a padlock and a
 * gold ring (it rattles now and then), the ones still ahead pale caged silhouettes, "+N" at each end.
 * A musician freed at the last place is first seen still caged; its cage bursts off with a pop and the
 * window slides on. In the first place's first show a wave runs up the band once (`tour`). Every shape
 * is baked; positions are set each frame on a few containers, nothing is traced. No words.
 */

import Phaser from 'phaser';

import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { lightFx } from '../../../systems/lightFx';
import { queuePicture } from '../../../utils/onDemandArt';
import { view } from '../../../utils/view';
import type { CarnivalFx } from '../CarnivalFx';
import { leaderKey } from '../carnivalLoad';
import { freedIndices, type AlbumSave } from '../win/album';
import { STRIP_LOOK, STRIP_POP, STRIP_TOUR } from './bandStrip.data';
import { bakeStripArt } from './bandStripArt';
import { addPic, makePill, makeSlot, type Pill } from './bandStripParts';
import { popCage, type Slot } from './bandStripPop';
import {
  lockedAlpha,
  newlyFreed,
  rattleAt,
  slotAt,
  slotState,
  stripGeom,
  tourAt,
  windowFade,
  windowStart,
  type StripGeom,
} from './bandStripRules';
import { rememberFreed, seenFreed } from './bandStripSeen';
import type { FaceSpot } from '../encore/stripFaces';
import { hudLean } from '../hud/hudLeanState';
import { leanGeom, leanShown, leanStart } from '../hud/leanStrip';

const N = MAP_PLACES.length;
const L = STRIP_LOOK;

export class BandStripFull {
  private readonly _g: StripGeom;
  private readonly _slots: Slot[] = [];
  private readonly _pre: Pill;
  private readonly _post: Pill;
  private readonly _current: number;
  private readonly _freed: ReadonlySet<number>;
  private readonly _fresh: number[];
  /** The window's first journey index (fractional while it slides). */
  private readonly _base: { v: number };
  private _ms = 0;
  /** The lean HUD: the friends already freed and nothing else (`hud/leanStrip.ts`). */
  private readonly _lean = hudLean();
  private _tourAt = -1;
  private _popped = false;
  private _hidden = false;
  private _picTry = -1000;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _fx: CarnivalFx | null,
    save: AlbumSave,
    placeId: string,
  ) {
    bakeStripArt(_scene);
    this._current = Math.max(
      0,
      MAP_PLACES.findIndex((p) => p.id === placeId),
    );
    this._freed = freedIndices(save);
    const geom = stripGeom(view);
    this._g = this._lean ? leanGeom(geom, leanShown(this._current, this._freed)) : geom;
    this._fresh = newlyFreed(seenFreed(), this._freed).filter((i) => i !== this._current);
    rememberFreed(this._freed);
    // With someone just freed, the window opens where it last stood (that one in the middle) and slides on after the pop.
    const last = this._fresh.at(-1);
    const from = last === undefined ? this._current : Math.min(this._current, last);
    this._base = { v: this._start(from) };
    for (let i = 0; i < N; i++) {
      const st = slotState(i, this._current, this._freed);
      this._slots.push(makeSlot(_scene, i, this._g.face, st, this._fresh.includes(i)));
    }
    this._pre = makePill(_scene, this._g.pre, this._g.pill, false);
    this._post = makePill(_scene, this._g.post, this._g.pill, true);
    this._fetch();
  }

  /** The press zone (for the tap that opens the Band). */
  get geom(): StripGeom {
    return this._g;
  }

  private _start(current: number): number {
    return this._lean
      ? leanStart(this._current, this._freed)
      : windowStart(N, current, this._g.window);
  }

  /** Fetches the pictures of the faces in (or next to) the window; they are put in as they arrive (`update`). */
  private _fetch(): void {
    const s = this._scene;
    const lo = Math.max(0, Math.floor(this._base.v) - 1);
    const hi = Math.min(N - 1, this._start(this._current) + this._g.window);
    let asked = false;
    for (let i = lo; i <= hi; i++) {
      const id = MAP_PLACES[i]?.id ?? '';
      if (s.textures.exists(leaderKey(id))) continue;
      queuePicture(s, leaderKey(id), `sprites/bandleaders/${id}.webp`);
      asked = true;
    }
    if (asked && !s.load.isLoading()) s.load.start();
  }

  /** Where the face of place `placeId` is now (the Encore's meter and show, `encore/stripFaces.ts`). */
  faceOf(placeId: string): FaceSpot | null {
    const slot = this._slots[MAP_PLACES.findIndex((p) => p.id === placeId)];
    if (!slot) return null;
    const b = slot.box;
    if (b.visible && b.alpha > 0.3)
      return { x: b.x, y: b.y, size: this._g.face * b.scaleX, shown: !this._hidden };
    // Beyond the window: the "+N" pill on its side stands in for it.
    const pill = slot.i < this._base.v ? this._pre.box : this._post.box;
    return {
      x: pill.x,
      y: pill.y,
      size: this._g.pill * pill.scaleX,
      shown: pill.visible && !this._hidden,
    };
  }

  /** The face of place `placeId` hops (a perk of its musician has just done its work). */
  hop(placeId: string, scale: number = STRIP_POP.hopScale): void {
    const slot = this._slots[MAP_PLACES.findIndex((p) => p.id === placeId)];
    if (!slot || slot.caged) return;
    this._scene.tweens.killTweensOf(slot.hop);
    slot.hop.s = 1;
    this._scene.tweens.add({
      targets: slot.hop,
      s: scale,
      duration: 140,
      yoyo: true,
      ease: 'Quad.Out',
    });
  }

  /** The first show's wave up the band (once; wordless). */
  tour(): void {
    if (this._tourAt < 0) this._tourAt = this._ms;
  }

  private _tour(): ReturnType<typeof tourAt> {
    return this._tourAt >= 0
      ? tourAt(
          this._ms - this._tourAt,
          this._g.window,
          STRIP_TOUR.zoom[this._g.portrait ? 'portrait' : 'landscape'],
        )
      : null;
  }

  get touring(): boolean {
    return this._tour() !== null;
  }

  /** For the dev checks. */
  get debug(): {
    base: number;
    current: number;
    fresh: number[];
    popped: boolean;
    touring: boolean;
  } {
    const { _current: current, _fresh: fresh, _popped: popped } = this;
    return { base: this._base.v, current, fresh: [...fresh], popped, touring: this.touring };
  }

  /** One frame; `hidden` while the place's end or results cover play. */
  update(dtMs: number, hidden: boolean): void {
    this._ms += dtMs;
    this._hidden = hidden;
    if (!this._popped && this._ms >= STRIP_POP.popAtMs) this._pop();
    if (this._ms - this._picTry >= 400) {
      this._picTry = this._ms;
      for (const slot of this._slots)
        if (!slot.pic && slot.box.visible)
          addPic(
            this._scene,
            slot,
            this._g.face,
            slotState(slot.i, this._current, this._freed) === 'locked',
          );
    }
    const W = this._g.window;
    const tour = this._tour();
    const zoom = tour?.zoom ?? 1;
    const anchor = this._g.portrait ? this._g.pre : this._g.post;
    for (const slot of this._slots) this._place(slot, zoom, anchor, tour?.wave ?? null);
    const start = Math.round(this._base.v);
    const after = N - start - W;
    const a = hidden ? 0 : 1;
    this._pre.box.setVisible(start > 0 && a > 0 && !this._lean).setAlpha(a);
    this._pre.text.setText(`+${start}`);
    const swell = (tour?.pill ?? 0) * STRIP_TOUR.pillSwell;
    const far = this._g.post;
    this._post.box
      .setVisible(after > 0 && a > 0 && !this._lean)
      .setAlpha(a * Math.min(1, lockedAlpha(2) + swell))
      .setScale(zoom * (1 + swell))
      .setPosition(anchor.x + (far.x - anchor.x) * zoom, anchor.y + (far.y - anchor.y) * zoom);
    this._post.text.setText(`+${after}`);
  }

  private _place(
    slot: Slot,
    zoom: number,
    anchor: { x: number; y: number },
    wave: number | null,
  ): void {
    const W = this._g.window;
    const k = slot.i - this._base.v;
    const state = slotState(slot.i, this._current, this._freed);
    const off = this._hidden || (this._lean && state !== 'freed');
    const fade = off ? 0 : windowFade(k, W);
    slot.box.setVisible(fade > 0);
    if (fade <= 0) return;
    const p = slotAt(this._g, k);
    const t = this._ms;
    // Faces hop in one after another as the strip opens.
    const hopT = t - (slot.i - Math.floor(this._base.v)) * L.hopStaggerMs;
    const open = hopT <= 0 ? 0 : hopT >= L.hopMs ? 1 : Phaser.Math.Easing.Back.Out(hopT / L.hopMs);
    let dy = (1 - open) * 40;
    if (!slot.caged) {
      const beat = ((t + slot.i * (L.beatMs / 4)) % L.beatMs) / L.beatMs;
      dy -= Math.abs(Math.sin(beat * Math.PI)) * L.bobPx;
    }
    const r = rattleAt({
      ms: t,
      k,
      caged: slot.caged,
      captive: slot.ring !== null,
      fresh: this._fresh.includes(slot.i) && !this._popped,
      wave,
    });
    let alpha = Math.min(1, open * 1.5) * fade;
    if (state === 'locked') alpha *= lockedAlpha(slot.i - this._current);
    if (slot.ring) {
      const b = 1 + Math.sin((t / 1000) * Math.PI * 2 * L.ringPerS) * L.ringBreathe;
      slot.ring.setScale(slot.disc.scaleX * b);
    }
    const x = p.x + r * L.rattle.px;
    const y = p.y + dy;
    slot.box
      .setPosition(anchor.x + (x - anchor.x) * zoom, anchor.y + (y - anchor.y) * zoom)
      .setScale(zoom * slot.hop.s * (0.6 + 0.4 * open))
      .setAngle(r * L.rattle.deg)
      .setAlpha(alpha);
  }

  /** The musicians freed at the last place lose their cages; then the window slides on. */
  private _pop(): void {
    this._popped = true;
    if (this._fresh.length === 0) return;
    const light = lightFx();
    for (const i of this._fresh) {
      const slot = this._slots[i];
      if (slot)
        popCage(
          this._scene,
          slot,
          this._fx,
          this._g.face,
          !this._hidden && slot.box.visible,
          light,
        );
    }
    const to = this._start(this._current);
    if (to === this._base.v) return;
    this._scene.tweens.add({
      targets: this._base,
      v: to,
      delay: STRIP_POP.slideDelayMs,
      duration: STRIP_POP.slideMs,
      ease: 'Sine.InOut',
    });
  }

  destroy(): void {
    this._scene.tweens.killTweensOf(this._base);
    for (const slot of this._slots) {
      this._scene.tweens.killTweensOf([slot.hop, ...slot.bars]);
      slot.box.destroy();
    }
    this._pre.box.destroy();
    this._post.box.destroy();
  }
}
