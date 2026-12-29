/** The bush and the tree as Phaser pictures between the painted world and the creatures: standing where the stage's eye sees them, rocking and dropping leaves when something stirs in them. */

import Phaser from 'phaser';

import { audioBus } from '../../audio/AudioBus';
import { gardenRustle } from '../../audio/garden/rustleSound';
import { BAKED_SCALE, bakeGraphics } from '../../utils/bake';
import { loadPictures } from '../../utils/onDemandArt';
import { view } from '../../utils/view';
import { mulTint, stageLight } from '../light/lightRules';
import { swapCoverTexture } from '../look/ground/coverBake';
import { groundOn } from '../look/ground/ground.data';
import { MID } from '../project';
import { ART } from './diorama.data';
import { stagePlace } from '../worlds/stagePlace';
import { noteCovers } from './coverSpots';
import { coverBoard } from './cover/CoverState';
import { COVER_DEPTH, COVER_PICS, RUSTLE, type CoverId } from './occluder.data';
import type { Cover } from './occluderRules';

/** A picture key for each place (a Phaser texture outlives its scene, and a place's covers are its own). */
const keyOf = (): string => `diorama_cover_${stagePlace()}`;
const leafOf = (): string => `diorama_leaf_${stagePlace()}`;

interface Flat {
  readonly img: Phaser.GameObjects.Image;
  readonly id: CoverId;
  ms: number;
  force: number;
}
interface Leaf {
  readonly img: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  spin: number;
  ms: number;
}

export class CoverFlats {
  private _flats: Flat[] = [];
  private readonly _leaves: Leaf[] = [];
  private _over = false;
  private _at: readonly Cover[] = [];
  private _clock = 0;
  private readonly _key: string;
  private readonly _leaf: string;

  constructor(private readonly _scene: Phaser.Scene) {
    coverBoard.flats = this;
    this._key = keyOf();
    this._leaf = leafOf();
    loadPictures(_scene, [{ key: this._key, path: ART.cover }], () => this._put());
  }

  get ready(): boolean {
    return this._flats.length > 0;
  }

  /** The covers' own pictures (the modelled creatures draw them on the stage instead). */
  get pictures(): readonly Phaser.GameObjects.Image[] {
    return this._flats.map((f) => f.img);
  }

  private _put(): void {
    const s = this._scene;
    if (this._over || this.ready || !s.textures.exists(this._key)) return;
    if (groundOn()) swapCoverTexture(s.textures, this._key);
    const tex = s.textures.get(this._key);
    for (const id of Object.keys(COVER_PICS) as CoverId[]) {
      const [x, y, w, h] = COVER_PICS[id].box;
      if (!tex.has(id)) tex.add(id, 0, x, y, w, h);
      const img = s.add.image(0, 0, this._key, id).setOrigin(0.5, 1).setDepth(COVER_DEPTH).setAlpha(0);
      img.setTint(mulTint(stageLight(stagePlace()).sun));
      s.tweens.add({ targets: img, alpha: 1, duration: 260 });
      this._flats.push({ img, id, ms: RUSTLE.ms, force: 0 });
    }
    bakeGraphics(s, this._leaf, 10, (g) => {
      g.fillStyle(RUSTLE.leafColour).lineStyle(2, 0x1f2138);
      g.fillEllipse(0, 0, 15, 8).strokeEllipse(0, 0, 15, 8);
    });
    for (let i = 0; i < RUSTLE.max; i++) {
      const img = s.add.image(0, 0, this._leaf).setDepth(COVER_DEPTH + 0.05);
      this._leaves.push({ img: img.setVisible(false), vx: 0, vy: 0, spin: 0, ms: 0 });
    }
  }

  step(covers: readonly Cover[], dt: number): void {
    noteCovers((this._at = covers));
    this._clock += dt;
    for (const f of this._flats) {
      const c = covers.find((o) => o.id === f.id);
      f.img.setVisible(!!c);
      if (!c) continue;
      f.ms = Math.min(RUSTLE.ms, f.ms + dt);
      const k = (1 - f.ms / RUSTLE.ms) * f.force;
      const rock = Math.sin(f.ms / 38) * k;
      // The wind: a slow lean, the tree's a little less than the bush's.
      const wind =
        Math.sin(this._clock / 900 + (f.id === 'tree' ? 1.7 : 0)) * 0.012 * gust(this._clock);
      f.img
        .setPosition(MID.x + c.footX, MID.y + c.footY)
        .setDisplaySize(c.w * (1 + rock * 0.03), c.h * (1 - rock * 0.03))
        .setRotation(
          rock * RUSTLE.tilt * (f.id === 'tree' ? 0.45 : 1) + wind * (f.id === 'tree' ? 0.6 : 1),
        );
    }
    for (const l of this._leaves) {
      if (l.ms <= 0) continue;
      l.ms -= dt;
      const s = dt / 1000;
      l.vy += RUSTLE.gravity * s;
      l.vx *= 1 - 1.6 * s;
      l.img.x += l.vx * s;
      l.img.y += l.vy * s;
      l.img.rotation += l.spin * s;
      l.img.setVisible(l.ms > 0).setAlpha(Math.min(1, l.ms / 260));
    }
  }

  /** Something stirs in `id`: it rocks, drops leaves and swishes. `force` about 1. */
  rustle(id: CoverId, force: number): void {
    const f = this._flats.find((o) => o.id === id);
    const c = this._at.find((o) => o.id === id);
    if (!f || !c) return;
    f.ms = 0;
    f.force = force;
    let n = Math.round(RUSTLE.leaves * force);
    for (const l of this._leaves) {
      if (n <= 0) break;
      if (l.ms > 0) continue;
      n--;
      const a = Math.PI * (1.08 + 0.84 * Math.random());
      l.img
        .setPosition(MID.x + c.x + Math.cos(a) * c.rx * 0.9, MID.y + c.y + Math.sin(a) * c.ry * 0.9)
        .setScale(BAKED_SCALE * (0.7 + Math.random() * 0.7));
      l.vx = Math.cos(a) * (60 + Math.random() * 110);
      l.vy = Math.sin(a) * (70 + Math.random() * 130);
      l.spin = (Math.random() - 0.5) * 12;
      l.ms = RUSTLE.lifeMs * (0.7 + Math.random() * 0.3);
    }
    const pan = (c.x / view.width) * 1.6;
    if (!gardenRustle(id, force, pan)) swish(force, pan);
  }

  destroy(): void {
    this._over = true;
    noteCovers([]);
    if (coverBoard.flats === this) Object.assign(coverBoard, { flats: null, covers: [] });
    for (const f of this._flats) f.img.destroy();
    for (const l of this._leaves) l.img.destroy();
    this._flats = [];
  }
}

/** The gusts: a slow swell on the wind (0.4 to 1.4). */
const gust = (ms: number): number => 0.9 + 0.5 * Math.sin(ms / 2300);

/** Two short breaths of high noise: leaves. */
function swish(force: number, pan: number): void {
  const ctx = audioBus.ready ? audioBus.context : null;
  const out = ctx && audioBus.bus('setpiece');
  if (!ctx || !out) return;
  const n = Math.floor(ctx.sampleRate * 0.26);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const breath = Math.sin(Math.PI * ((t * 2) % 1)) ** 2 * (t < 0.5 ? 1 : 0.7);
    d[i] = (Math.random() * 2 - 1) * breath;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = 3800;
  f.Q.value = 0.7;
  const g = ctx.createGain();
  g.gain.value = 0.13 * Math.min(1.2, force);
  src.connect(f).connect(g);
  if (typeof ctx.createStereoPanner === 'function') {
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    g.connect(p).connect(out);
  } else g.connect(out);
  src.start();
}
