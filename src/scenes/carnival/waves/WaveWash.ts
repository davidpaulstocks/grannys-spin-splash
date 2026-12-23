/**
 * The wash that ends a wave: a sweep of water across the field that soaks and pops every creature
 * still there with its ordinary one-hit exit, paying its coins, so leaving some behind is never a
 * loss. Never the boss, the band or anything already leaving. The wall is then truly empty.
 */

import type Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { CarnivalTarget } from '../CarnivalTarget';
import { playBottom } from '../playArea';
import type { ScenePieces } from '../sceneHosts';
import { WASH } from './waveWash.data';
import { washBandBox, washBandProfile, washDelays, washGold, washable } from './waveWashRules';

const BAND_KEY = 'carn_wash_band';
const BAND_TEXELS = 64;

/** The band's picture: white, soft at both sides (`washBandProfile`), baked once and tinted. */
function bakeBand(scene: Phaser.Scene): void {
  if (scene.textures.exists(BAND_KEY)) return;
  const tex = scene.textures.createCanvas(BAND_KEY, BAND_TEXELS, 4);
  if (!tex) return;
  for (let i = 0; i < BAND_TEXELS; i++) {
    tex.context.fillStyle = `rgba(255,255,255,${washBandProfile(i / (BAND_TEXELS - 1)).toFixed(4)})`;
    tex.context.fillRect(i, 0, 1, 4);
  }
  tex.refresh();
}

interface Queued {
  readonly t: CarnivalTarget;
  left: number;
}

export class WaveWash {
  private _queue: Queued[] = [];
  private _band: Phaser.GameObjects.Image | null = null;

  constructor(private readonly _p: ScenePieces) {}

  /** Creatures waiting for the water. */
  get pending(): number {
    return this._queue.length;
  }

  /** Starts a sweep over everything washable now. */
  start(): void {
    const list = this._p.field().list.filter((t) =>
      washable({
        alive: t.alive,
        state: t.state,
        isBoss: t.isBoss,
        kind: t.def.kind,
        x: t.x,
      }),
    );
    if (list.length === 0) return;
    const delays = washDelays(
      list.map((t) => t.x),
      view.left,
      view.right,
    );
    this._queue = list.map((t, i) => ({ t, left: delays[i] ?? 0 }));
    this._sweepBand();
  }

  /** Pops each creature as the water reaches it. */
  update(dtMs: number): void {
    if (this._queue.length === 0) return;
    const rest: Queued[] = [];
    for (const q of this._queue) {
      q.left -= dtMs;
      if (q.left > 0) rest.push(q);
      else this._wash(q.t);
    }
    this._queue = rest;
  }

  private _wash(t: CarnivalTarget): void {
    if (!t.alive || t.state !== 'live') return;
    const p = this._p;
    const gold = washGold(t.def.gold, t.loot);
    t.loot = 0;
    if (gold > 0) p.hits().pay(gold, t.x, t.y, false);
    p.fx().splash(t.x, t.y, WASH.droplets, 1);
    t.pop('pop', 1, 0);
  }

  private _sweepBand(): void {
    const s = this._p.scene;
    const w = view.width * WASH.bandShare;
    const box = washBandBox(view.top, playBottom());
    this._band?.destroy();
    bakeBand(s);
    const band = s.add
      .image(view.left - w, box.y, BAND_KEY)
      .setDisplaySize(w, box.h)
      .setTint(COLOUR.waterBlue)
      .setAlpha(WASH.bandAlpha)
      .setDepth(WASH.depth);
    this._band = band;
    s.tweens.add({
      targets: band,
      x: view.right + w,
      duration: WASH.sweepMs + 150,
      ease: 'Quad.easeInOut',
      onComplete: () => {
        band.destroy();
        if (this._band === band) this._band = null;
      },
    });
  }
}
